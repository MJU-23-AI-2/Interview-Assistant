"""综合评分与自信度评估服务"""

import numpy as np
from models.schemas import (
    AnalysisMode,
    AcousticFeatures,
    NLPFeatures,
    ASRResult,
    AnalysisResult,
)
from loguru import logger


class ScoringEngine:
    """评分引擎"""

    # 评分权重
    WEIGHTS = {
        "speed": 0.15,
        "pause": 0.10,
        "filler": 0.15,
        "pitch": 0.10,
        "energy": 0.10,
        "confidence": 0.20,
        "structure": 0.10,  # 面试模式
        "keyword": 0.10,    # 面试模式
    }

    # 语速评分区间 (字/分钟)
    SPEED_RANGES = [
        (0, 120, 30, "过慢，缺乏活力"),
        (120, 180, 60, "偏慢"),
        (180, 280, 95, "理想范围"),
        (280, 350, 60, "偏快"),
        (350, float("inf"), 30, "过快，听众难以跟上"),
    ]

    # 停顿评分区间
    PAUSE_RANGES = [
        (0, 0.05, 60, "停顿过少，缺乏节奏感"),
        (0.05, 0.15, 95, "理想停顿比例"),
        (0.15, 0.25, 60, "停顿偏多"),
        (0.25, float("inf"), 30, "停顿过多，表达不流畅"),
    ]

    # 语气词评分区间
    FILLER_RANGES = [
        (0, 0.02, 95, "语气词很少，表达干净"),
        (0.02, 0.05, 70, "语气词适中"),
        (0.05, 0.10, 50, "语气词偏多"),
        (0.10, float("inf"), 30, "语气词过多，影响表达"),
    ]

    # 改进建议模板
    SUGGESTIONS = {
        "speed_slow": "语速偏慢({wpm:.0f}字/分钟)，建议适当加快语速，保持在 180-280 字/分钟。",
        "speed_fast": "语速偏快({wpm:.0f}字/分钟)，建议放慢语速，让听众更容易理解。",
        "pause_low": "停顿过少，建议在关键点适当停顿，增强表达的节奏感。",
        "pause_high": "停顿过多({ratio:.0%})，影响表达流畅性，建议减少不必要的停顿。",
        "filler_high": "语气词'{word}'出现 {count} 次，建议刻意减少，可以用停顿代替。",
        "pitch_low": "语调较为平淡，建议增加语调起伏，让表达更有感染力。",
        "energy_low": "音量不够稳定，建议保持均匀的音量，增强自信感。",
        "confidence_low": "自信度较低，建议练习时注意语速、语调和减少语气词。",
        "structure_low": "回答结构不够清晰，建议使用 STAR 法则(情境-任务-行动-结果)组织回答。",
        "keyword_low": "关键词命中率较低({score:.0f}%)，建议在回答中融入更多岗位相关术语。",
    }

    def score(
        self,
        acoustic: AcousticFeatures,
        nlp: NLPFeatures,
        asr: ASRResult,
        mode: AnalysisMode,
    ) -> AnalysisResult:
        """
        计算综合评分

        Args:
            acoustic: 声学特征
            nlp: NLP 分析结果
            asr: ASR 识别结果
            mode: 分析模式

        Returns:
            综合分析结果
        """
        # 计算语速 (基于 ASR 结果)
        text_length = len(asr.text)
        speech_rate_wpm = (text_length / acoustic.duration_s * 60) if acoustic.duration_s > 0 else 0
        speech_rate_per_second = text_length / acoustic.duration_s if acoustic.duration_s > 0 else 0

        # 使用 model_copy 更新语速字段（Pydantic v2 安全做法，避免 in-place 修改不可靠）
        acoustic = acoustic.model_copy(update={
            "speech_rate_wpm": speech_rate_wpm,
            "speech_rate_per_second": speech_rate_per_second,
        })

        logger.info(f"语速计算: text_length={text_length}, duration={acoustic.duration_s:.1f}s, wpm={speech_rate_wpm:.0f}, pauses={len(acoustic.pauses)}")

        # 计算各维度分数
        speed_score = self._score_speed(speech_rate_wpm)
        pause_score = self._score_pause(acoustic.total_pause_ratio)
        filler_score = self._score_filler(nlp.filler_ratio)
        pitch_score = self._score_pitch(acoustic.pitch_std, acoustic.pitch_mean)
        energy_score = self._score_energy(acoustic.energy_std, acoustic.energy_mean)

        # 自信度评分
        confidence_score = self._calculate_confidence(
            pitch_cv=acoustic.pitch_std / acoustic.pitch_mean if acoustic.pitch_mean > 0 else 0,
            energy_stability=acoustic.energy_std / acoustic.energy_mean if acoustic.energy_mean > 0 else 0,
            speech_rate=speech_rate_wpm,
            pause_ratio=acoustic.total_pause_ratio,
            filler_ratio=nlp.filler_ratio,
            sentence_fluency=1.0 - (nlp.repetition_count / nlp.total_chars if nlp.total_chars > 0 else 0),
        )

        # 面试模式额外评分
        structure_score = None
        keyword_score = None

        if mode == AnalysisMode.INTERVIEW:
            if nlp.structure:
                structure_score = nlp.structure.star_score
            keyword_score = nlp.keyword_score

        # 计算加权总分
        overall_score = self._calculate_overall_score(
            speed_score=speed_score,
            pause_score=pause_score,
            filler_score=filler_score,
            pitch_score=pitch_score,
            energy_score=energy_score,
            confidence_score=confidence_score,
            structure_score=structure_score,
            keyword_score=keyword_score,
            mode=mode,
        )

        # 生成改进建议
        suggestions = self._generate_suggestions(
            speed_score=speed_score,
            pause_score=pause_score,
            filler_score=filler_score,
            pitch_score=pitch_score,
            energy_score=energy_score,
            confidence_score=confidence_score,
            structure_score=structure_score,
            keyword_score=keyword_score,
            speech_rate_wpm=speech_rate_wpm,
            pause_ratio=acoustic.total_pause_ratio,
            filler_words=nlp.filler_words,
            keyword_score_value=nlp.keyword_score,
            mode=mode,
        )

        logger.info(f"评分完成: 总分={overall_score:.1f}, 自信度={confidence_score:.1f}")

        return AnalysisResult(
            speed_score=speed_score,
            pause_score=pause_score,
            filler_score=filler_score,
            pitch_score=pitch_score,
            energy_score=energy_score,
            structure_score=structure_score,
            keyword_score=keyword_score,
            confidence_score=confidence_score,
            overall_score=overall_score,
            acoustic=acoustic,
            nlp=nlp,
            transcript=asr.text,
            suggestions=suggestions,
        )

    def _score_speed(self, wpm: float) -> float:
        """语速评分"""
        for min_val, max_val, score, _ in self.SPEED_RANGES:
            if min_val <= wpm < max_val:
                return float(score)
        return 30.0

    def _score_pause(self, ratio: float) -> float:
        """停顿评分"""
        for min_val, max_val, score, _ in self.PAUSE_RANGES:
            if min_val <= ratio < max_val:
                return float(score)
        return 30.0

    def _score_filler(self, ratio: float) -> float:
        """语气词评分"""
        for min_val, max_val, score, _ in self.FILLER_RANGES:
            if min_val <= ratio < max_val:
                return float(score)
        return 30.0

    def _score_pitch(self, pitch_std: float, pitch_mean: float) -> float:
        """音调评分"""
        if pitch_mean == 0:
            return 50.0

        # 计算变异系数 (CV)
        cv = pitch_std / pitch_mean

        # 理想 CV 范围: 0.15-0.4
        if 0.15 <= cv <= 0.4:
            return 95.0
        elif 0.10 <= cv < 0.15:
            return 70.0
        elif 0.4 < cv <= 0.5:
            return 70.0
        elif cv < 0.10:
            return 50.0  # 语调过于平淡
        else:
            return 50.0  # 语调起伏过大

    def _score_energy(self, energy_std: float, energy_mean: float) -> float:
        """能量评分"""
        if energy_mean == 0:
            return 50.0

        # 计算变异系数
        cv = energy_std / energy_mean

        # 理想 CV 范围: 0.2-0.5
        if 0.2 <= cv <= 0.5:
            return 95.0
        elif 0.1 <= cv < 0.2:
            return 70.0
        elif 0.5 < cv <= 0.7:
            return 70.0
        elif cv < 0.1:
            return 50.0  # 音量过于平稳
        else:
            return 50.0  # 音量变化过大

    def _calculate_confidence(
        self,
        pitch_cv: float,
        energy_stability: float,
        speech_rate: float,
        pause_ratio: float,
        filler_ratio: float,
        sentence_fluency: float,
    ) -> float:
        """计算自信度评分"""
        # 各特征的评分函数
        scores = {}

        # 音调变异系数 (越高越好，适度范围 0.15-0.4)
        if 0.15 <= pitch_cv <= 0.4:
            scores["pitch"] = 1.0
        elif pitch_cv < 0.15:
            scores["pitch"] = pitch_cv / 0.15
        else:
            scores["pitch"] = max(0, 1.0 - (pitch_cv - 0.4) / 0.3)

        # 能量稳定性 (标准差越小越好)
        scores["energy"] = max(0, 1.0 - energy_stability)

        # 语速 (180-280 字/分钟为佳)
        if 180 <= speech_rate <= 280:
            scores["speed"] = 1.0
        elif speech_rate < 180:
            scores["speed"] = speech_rate / 180
        else:
            scores["speed"] = max(0, 1.0 - (speech_rate - 280) / 200)

        # 停顿占比 (5%-15% 为佳)
        if 0.05 <= pause_ratio <= 0.15:
            scores["pause"] = 1.0
        elif pause_ratio < 0.05:
            scores["pause"] = pause_ratio / 0.05
        else:
            scores["pause"] = max(0, 1.0 - (pause_ratio - 0.15) / 0.2)

        # 语气词占比 (越低越好)
        scores["filler"] = max(0, 1.0 - filler_ratio * 10)

        # 句子流畅度
        scores["fluency"] = sentence_fluency

        # 加权求和
        weights = {
            "pitch": 0.15,
            "energy": 0.15,
            "speed": 0.20,
            "pause": 0.15,
            "filler": 0.20,
            "fluency": 0.15,
        }

        confidence = sum(scores[k] * weights[k] for k in weights) * 100

        return min(100, max(0, confidence))

    def _calculate_overall_score(
        self,
        speed_score: float,
        pause_score: float,
        filler_score: float,
        pitch_score: float,
        energy_score: float,
        confidence_score: float,
        structure_score: float | None,
        keyword_score: float | None,
        mode: AnalysisMode,
    ) -> float:
        """计算加权总分"""
        if mode == AnalysisMode.INTERVIEW:
            # 面试模式包含结构和关键词评分
            total_weight = (
                self.WEIGHTS["speed"]
                + self.WEIGHTS["pause"]
                + self.WEIGHTS["filler"]
                + self.WEIGHTS["pitch"]
                + self.WEIGHTS["energy"]
                + self.WEIGHTS["confidence"]
                + self.WEIGHTS["structure"]
                + self.WEIGHTS["keyword"]
            )

            score = (
                speed_score * self.WEIGHTS["speed"]
                + pause_score * self.WEIGHTS["pause"]
                + filler_score * self.WEIGHTS["filler"]
                + pitch_score * self.WEIGHTS["pitch"]
                + energy_score * self.WEIGHTS["energy"]
                + confidence_score * self.WEIGHTS["confidence"]
                + (structure_score or 0) * self.WEIGHTS["structure"]
                + (keyword_score or 0) * self.WEIGHTS["keyword"]
            ) / total_weight
        else:
            # 演讲模式
            total_weight = (
                self.WEIGHTS["speed"]
                + self.WEIGHTS["pause"]
                + self.WEIGHTS["filler"]
                + self.WEIGHTS["pitch"]
                + self.WEIGHTS["energy"]
                + self.WEIGHTS["confidence"]
            )

            score = (
                speed_score * self.WEIGHTS["speed"]
                + pause_score * self.WEIGHTS["pause"]
                + filler_score * self.WEIGHTS["filler"]
                + pitch_score * self.WEIGHTS["pitch"]
                + energy_score * self.WEIGHTS["energy"]
                + confidence_score * self.WEIGHTS["confidence"]
            ) / total_weight

        return round(score, 1)

    def _generate_suggestions(
        self,
        speed_score: float,
        pause_score: float,
        filler_score: float,
        pitch_score: float,
        energy_score: float,
        confidence_score: float,
        structure_score: float | None,
        keyword_score: float | None,
        speech_rate_wpm: float,
        pause_ratio: float,
        filler_words: list,
        keyword_score_value: float,
        mode: AnalysisMode,
    ) -> list[str]:
        """生成改进建议"""
        suggestions = []

        # 语速建议
        if speed_score < 70:
            if speech_rate_wpm < 180:
                suggestions.append(self.SUGGESTIONS["speed_slow"].format(wpm=speech_rate_wpm))
            else:
                suggestions.append(self.SUGGESTIONS["speed_fast"].format(wpm=speech_rate_wpm))

        # 停顿建议
        if pause_score < 70:
            if pause_ratio < 0.05:
                suggestions.append(self.SUGGESTIONS["pause_low"])
            else:
                suggestions.append(self.SUGGESTIONS["pause_high"].format(ratio=pause_ratio))

        # 语气词建议
        if filler_score < 70 and filler_words:
            top_filler = filler_words[0]
            suggestions.append(self.SUGGESTIONS["filler_high"].format(
                word=top_filler.word,
                count=top_filler.count,
            ))

        # 音调建议
        if pitch_score < 70:
            suggestions.append(self.SUGGESTIONS["pitch_low"])

        # 能量建议
        if energy_score < 70:
            suggestions.append(self.SUGGESTIONS["energy_low"])

        # 自信度建议
        if confidence_score < 60:
            suggestions.append(self.SUGGESTIONS["confidence_low"])

        # 面试模式建议
        if mode == AnalysisMode.INTERVIEW:
            if structure_score is not None and structure_score < 60:
                suggestions.append(self.SUGGESTIONS["structure_low"])

            if keyword_score is not None and keyword_score < 60:
                suggestions.append(self.SUGGESTIONS["keyword_low"].format(score=keyword_score_value))

        return suggestions
