"""LLM 评分服务 - 基于大模型的内容/结构/建议评估"""

import json
import httpx
from config import get_settings
from models.schemas import AcousticFeatures, NLPFeatures, AnalysisMode, LLMEvaluation
from loguru import logger


class LLMScoringService:
    """LLM 评分服务

    负责内容质量、STAR 结构、关键词语义匹配、改进建议等需要语义理解的维度。
    声学特征（语速/停顿/音调/能量）仍由算法评分。
    """

    def __init__(self):
        self.settings = get_settings()
        self.api_key = self.settings.MIMO_API_KEY
        self.base_url = self.settings.MIMO_BASE_URL
        self.model = self.settings.MIMO_LLM_MODEL
        self.timeout = 60.0

    async def evaluate(
        self,
        text: str,
        acoustic: AcousticFeatures,
        nlp: NLPFeatures,
        mode: AnalysisMode,
        job_title: str | None = None,
        target_keywords: list[str] | None = None,
    ) -> LLMEvaluation:
        """LLM 综合评估"""
        prompt = self._build_prompt(
            text=text,
            acoustic=acoustic,
            nlp=nlp,
            mode=mode,
            job_title=job_title,
            target_keywords=target_keywords,
        )

        try:
            result = await self._call_llm(prompt)
            evaluation = self._parse_response(result, mode)
            logger.info(
                f"LLM 评分完成: structure={evaluation.structure_score}, "
                f"keyword={evaluation.keyword_score}, content={evaluation.content_score}"
            )
            return evaluation
        except Exception as e:
            error_msg = f"{type(e).__name__}: {e}"
            logger.error(f"LLM 评分失败，回退到算法评分 | {error_msg}")
            return self._fallback_evaluation(
                text=text,
                acoustic=acoustic,
                nlp=nlp,
                mode=mode,
                error_msg=error_msg,
            )

    def _build_prompt(
        self,
        text: str,
        acoustic: AcousticFeatures,
        nlp: NLPFeatures,
        mode: AnalysisMode,
        job_title: str | None,
        target_keywords: list[str] | None,
    ) -> str:
        """构造评估 prompt"""

        # 声学特征摘要（供 LLM 参考，不参与评分）
        if acoustic.pitch_mean > 0:
            pitch_cv = acoustic.pitch_std / acoustic.pitch_mean
            acoustic_summary = (
                f"- 语速: {acoustic.speech_rate_wpm:.0f} 字/分钟\n"
                f"- 停顿占比: {acoustic.total_pause_ratio:.1%}\n"
                f"- 音调变异系数: {pitch_cv:.2f}"
            )
        else:
            acoustic_summary = (
                f"- 语速: {acoustic.speech_rate_wpm:.0f} 字/分钟\n"
                f"- 停顿占比: {acoustic.total_pause_ratio:.1%}\n"
                f"- 音调数据: 不可用"
            )

        # 语气词摘要
        filler_summary = "无"
        if nlp.filler_words:
            top_fillers = [f"{fw.word}({fw.count}次)" for fw in nlp.filler_words[:5]]
            filler_summary = "、".join(top_fillers)

        # 关键词信息
        if target_keywords:
            keyword_section = f"""
**目标关键词**: {', '.join(target_keywords)}
**算法已检测到的命中**: {', '.join(nlp.keyword_hits) if nlp.keyword_hits else '无'}
**算法未命中的**: {', '.join(nlp.keyword_misses) if nlp.keyword_misses else '无'}
请在 keyword_score 中评估语义相关的关键词命中（如候选人说了"容器化"但目标是"Docker"，应视为相关）。"""
        else:
            keyword_section = """
**目标关键词**: 未提供
请在 keyword_score 中根据回答内容评估专业术语的使用程度（0-100）。如果回答中几乎没有专业术语，请给低分。"""

        # 模式特定指令
        if mode == AnalysisMode.INTERVIEW:
            mode_instruction = """
这是一段**面试回答**，请重点评估：
1. STAR 结构（情境-任务-行动-结果）的完整性和逻辑性
2. 回答是否体现了岗位相关的专业能力
3. 是否有具体案例和量化数据
4. 回答的深度和说服力"""
        else:
            mode_instruction = """
这是一段**演讲/表达**，请重点评估：
1. 表达的逻辑性和条理性
2. 内容的吸引力和说服力
3. 是否有明确的观点和论据支撑"""

        job_section = f"\n**面试岗位**: {job_title}" if job_title else ""

        prompt = f"""你是一位专业的面试教练和表达能力评估专家。请对以下语音转写文本进行多维度评估。

**转写文本**:
{text}
{job_section}

**声学特征参考**（仅作参考，不计入评分）:
{acoustic_summary}

**语气词检测**: {filler_summary}
{keyword_section}
{mode_instruction}

**评分标准**（每项 0-100 分）:

1. **structure_score** - 回答结构评分 (STAR 法则)
   - 90-100: STAR 四要素完整，结构清晰，逻辑严密
   - 70-89: 包含 3 个以上 STAR 要素，结构较完整
   - 50-69: 包含 1-2 个 STAR 要素，结构较松散
   - 0-49: 几乎没有 STAR 要素，缺乏结构
   ⚠️ 注意: 如果回答简短、缺乏具体案例、没有明确的"情境-任务-行动-结果"逻辑，请给低分（50 以下），不要因为"表达流畅"就给高分

2. **keyword_score** - 关键词/专业术语评分（考虑语义相关性）
   - 90-100: 充分使用专业术语，覆盖全面
   - 70-89: 使用了大部分关键术语
   - 50-69: 部分术语提及，但不够全面
   - 0-49: 缺少专业术语
   ⚠️ 注意: 如果回答中几乎没有专业术语或行业概念，请给低分（30 以下）

3. **content_score** - 内容质量评分
   - 90-100: 内容深入、有具体案例、有量化数据、说服力强
   - 70-89: 内容较充实，有案例但不够具体
   - 50-69: 内容偏浅，缺乏具体细节
   - 0-49: 内容空洞，缺乏实质性内容

4. **confidence_score** - 表达自信度评分
   - 90-100: 表达坚定有力，用词果断，有说服力
   - 70-89: 表达较为自信，偶有犹豫
   - 50-69: 表达不够坚定，犹豫较多
   - 0-49: 表达含糊，大量不确定性用词

5. **suggestions** - 改进建议
   - 针对具体回答内容给出 2-4 条个性化建议
   - 每条建议应具体、可操作，引用回答中的具体内容
   - 不要用模板化语言

请严格按以下 JSON 格式返回，不要输出其他内容:
{{
  "structure_score": <0-100>,
  "keyword_score": <0-100>,
  "content_score": <0-100>,
  "confidence_score": <0-100>,
  "suggestions": ["建议1", "建议2", ...]
}}"""

        return prompt

    async def _call_llm(self, prompt: str) -> str:
        """调用 LLM API"""
        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": "你是一位专业的面试教练，擅长评估表达能力。请严格按照要求的 JSON 格式返回结果，不要输出其他内容。",
                },
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.3,
            "max_tokens": 4096,
            "stream": False,
        }

        headers = {"api-key": self.api_key, "Content-Type": "application/json"}

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(
                f"{self.base_url}/v1/chat/completions",
                headers=headers,
                json=payload,
            )

            if response.status_code != 200:
                body = response.text[:500]
                raise RuntimeError(
                    f"API 返回 {response.status_code}: {body}"
                )

            result = response.json()

        try:
            msg = result["choices"][0]["message"]
            content = msg.get("content", "")
            # 某些推理模型会把内容放在 reasoning_content 里
            if not content and msg.get("reasoning_content"):
                content = msg["reasoning_content"]
            if not content:
                raise RuntimeError(
                    f"模型返回空 content，可能 token 不足: {json.dumps(result, ensure_ascii=False)[:300]}"
                )
            return content
        except (KeyError, IndexError) as e:
            raise RuntimeError(
                f"响应格式异常: {json.dumps(result, ensure_ascii=False)[:300]}"
            ) from e

    def _parse_response(self, content: str, mode: AnalysisMode) -> LLMEvaluation:
        """解析 LLM 返回的 JSON"""
        json_str = content.strip()
        if json_str.startswith("```"):
            lines = json_str.split("\n")
            json_str = "\n".join(
                l for l in lines if not l.strip().startswith("```")
            )

        try:
            data = json.loads(json_str)
        except json.JSONDecodeError as e:
            raise RuntimeError(
                f"JSON 解析失败: {content[:200]}"
            ) from e

        def clamp_score(val, default=50.0):
            try:
                return max(0.0, min(100.0, float(val)))
            except (TypeError, ValueError):
                return default

        suggestions = data.get("suggestions", [])
        if not isinstance(suggestions, list):
            suggestions = []
        suggestions = [str(s) for s in suggestions[:5]]

        return LLMEvaluation(
            structure_score=clamp_score(data.get("structure_score")),
            keyword_score=clamp_score(data.get("keyword_score")),
            content_score=clamp_score(data.get("content_score")),
            confidence_score=clamp_score(data.get("confidence_score")),
            suggestions=suggestions,
        )

    def _fallback_evaluation(
        self,
        text: str,
        acoustic: AcousticFeatures,
        nlp: NLPFeatures,
        mode: AnalysisMode,
        error_msg: str,
    ) -> LLMEvaluation:
        """LLM 失败时的回退评估 — 基于算法数据生成有意义的建议"""

        # ---- 结构评分 ----
        if nlp.structure and any([
            nlp.structure.has_situation,
            nlp.structure.has_task,
            nlp.structure.has_action,
            nlp.structure.has_result,
        ]):
            structure_score = nlp.structure.star_score
        else:
            structure_score = 30.0

        # ---- 关键词评分 ----
        if nlp.keyword_hits or nlp.keyword_misses:
            keyword_score = nlp.keyword_score
        else:
            keyword_score = 30.0

        # ---- 内容 / 自信度 (无法评估，给中位分) ----
        content_score = 50.0
        confidence_score = 50.0

        # ---- 基于算法数据生成建议 ----
        suggestions = []

        # 语速建议
        wpm = acoustic.speech_rate_wpm
        if wpm < 150:
            suggestions.append(f"语速偏慢（{wpm:.0f} 字/分钟），建议适当加快节奏，保持在 180-280 字/分钟的理想范围。")
        elif wpm > 300:
            suggestions.append(f"语速偏快（{wpm:.0f} 字/分钟），建议放慢语速，让听众更容易跟上你的思路。")

        # 停顿建议
        if acoustic.total_pause_ratio > 0.20:
            suggestions.append(f"停顿占比偏高（{acoustic.total_pause_ratio:.0%}），过多的停顿会影响表达流畅性，建议减少不必要的停顿。")
        elif acoustic.total_pause_ratio < 0.05:
            suggestions.append("停顿过少，建议在关键点适当停顿，给听众消化信息的时间。")

        # 语气词建议
        if nlp.filler_words:
            top = nlp.filler_words[0]
            if top.count >= 3:
                suggestions.append(f"语气词「{top.word}」出现了 {top.count} 次，建议刻意减少，可以用短暂停顿代替。")

        # 结构建议
        if nlp.structure:
            missing = []
            if not nlp.structure.has_situation:
                missing.append("情境")
            if not nlp.structure.has_task:
                missing.append("任务")
            if not nlp.structure.has_action:
                missing.append("行动")
            if not nlp.structure.has_result:
                missing.append("结果")
            if len(missing) >= 2:
                suggestions.append(f"回答缺少 STAR 结构中的「{'」「'.join(missing)}」，建议用 STAR 法则（情境-任务-行动-结果）组织回答。")

        # 关键词建议
        if nlp.keyword_misses and len(nlp.keyword_misses) >= 2:
            suggestions.append(f"未提及关键词「{nlp.keyword_misses[0]}」等，建议在回答中融入更多岗位相关术语。")

        # 重复词建议
        if nlp.repetition_count >= 3:
            suggestions.append(f"检测到 {nlp.repetition_count} 处重复表达，建议丰富用词，避免同一词汇反复出现。")

        # 兜底
        if not suggestions:
            suggestions.append("整体表达尚可，建议在回答中加入更多具体案例和量化数据来增强说服力。")

        # 标注 LLM 不可用
        suggestions.insert(0, f"⚠️ AI 评分暂不可用（{error_msg}），以下为基于语音特征的算法分析建议。")

        return LLMEvaluation(
            structure_score=structure_score,
            keyword_score=keyword_score,
            content_score=content_score,
            confidence_score=confidence_score,
            suggestions=suggestions,
        )


def get_llm_scoring_service() -> LLMScoringService:
    """获取 LLM 评分服务实例"""
    return LLMScoringService()
