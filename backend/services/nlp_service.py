"""NLP 文本分析服务"""

import re
import jieba
from models.schemas import (
    AnalysisMode,
    NLPFeatures,
    FillerWord,
    AnswerStructure,
)
from loguru import logger


# 语气词词典
FILLER_WORDS_ZH = {
    "高频": ["嗯", "啊", "呃", "额", "噢", "哦"],
    "口语化": ["那个", "就是说", "然后", "就是", "对对对", "这个"],
    "口头禅": ["基本上", "我觉得吧", "怎么说呢", "你懂的", "其实", "反正"],
}

# STAR 结构检测模式
STAR_PATTERNS = {
    "situation": [
        r"当时", r"有一次", r"在.*的时候", r"当时的背景是", r"那时候",
        r"那个时候", r"遇到.*情况", r"面临.*问题", r"在.*项目中",
    ],
    "task": [
        r"我的任务是", r"需要我", r"负责", r"目标是", r"要求是",
        r"我需要", r"我被安排", r"我的职责是", r"主要工作是",
    ],
    "action": [
        r"我做了", r"我采用了", r"通过.*方式", r"首先.*然后.*最后",
        r"我.*采取.*措施", r"我.*实施", r"我.*执行", r"我.*完成",
        r"第一步.*第二步", r"首先.*接着.*最终",
    ],
    "result": [
        r"最终", r"结果是", r"取得了", r"提升了", r"完成了",
        r"达到了", r"实现了", r"获得了", r"成功.*了",
        r"效果.*好", r"成绩.*好",
    ],
}

# 量化结果模式
QUANTIFIED_RESULT_PATTERNS = [
    r"\d+%", r"\d+倍", r"提升.*\d+", r"增加.*\d+", r"减少.*\d+",
    r"节省.*\d+", r"提高.*\d+", r"降低.*\d+", r"达到.*\d+",
]


class NLPAnalyzer:
    """NLP 分析器"""

    def __init__(self):
        # 初始化 jieba
        jieba.initialize()

        # 展开语气词列表
        self.filler_words = []
        for category, words in FILLER_WORDS_ZH.items():
            self.filler_words.extend(words)

    async def analyze(
        self,
        text: str,
        mode: AnalysisMode,
        target_keywords: list[str] = None,
        job_title: str = None,
    ) -> NLPFeatures:
        """
        分析文本

        Args:
            text: ASR 转写文本
            mode: 分析模式
            target_keywords: 目标关键词
            job_title: 岗位名称

        Returns:
            NLP 分析特征
        """
        # 语气词检测
        filler_words = self._detect_filler_words(text)
        filler_ratio = sum(f.count for f in filler_words) / len(text) if text else 0

        # 关键词匹配
        keyword_hits, keyword_misses, keyword_score = self._match_keywords(
            text, target_keywords
        )

        # 回答结构分析 (面试模式)
        structure = None
        if mode == AnalysisMode.INTERVIEW:
            structure = self._analyze_structure(text)

        # 文本统计
        total_chars = len(text)
        sentences = re.split(r'[。！？.!?]', text)
        sentences = [s.strip() for s in sentences if s.strip()]
        avg_sentence_length = total_chars / len(sentences) if sentences else 0

        # 重复词检测
        repetition_count = self._detect_repetitions(text)

        logger.info(f"NLP 分析完成: 字数={total_chars}, 语气词={len(filler_words)}个, 关键词命中={len(keyword_hits)}")

        return NLPFeatures(
            filler_words=filler_words,
            filler_ratio=filler_ratio,
            keyword_hits=keyword_hits,
            keyword_misses=keyword_misses,
            keyword_score=keyword_score,
            structure=structure,
            total_chars=total_chars,
            avg_sentence_length=avg_sentence_length,
            repetition_count=repetition_count,
        )

    def _detect_filler_words(self, text: str) -> list[FillerWord]:
        """检测语气词"""
        results = []

        for word in self.filler_words:
            # 找到所有出现位置
            positions = []
            start = 0
            while True:
                idx = text.find(word, start)
                if idx == -1:
                    break
                positions.append(idx)
                start = idx + len(word)

            if positions:
                # 计算出现位置的时间戳 (假设均匀分布)
                # 这里简化处理，实际应该结合 ASR 的时间戳
                ratio = len(positions) * len(word) / len(text) if text else 0

                results.append(FillerWord(
                    word=word,
                    count=len(positions),
                    positions=[float(p) / len(text) for p in positions],  # 归一化位置
                    ratio=ratio,
                ))

        # 按出现次数排序
        results.sort(key=lambda x: x.count, reverse=True)

        return results

    def _match_keywords(
        self, text: str, target_keywords: list[str] = None
    ) -> tuple[list[str], list[str], float]:
        """匹配关键词"""
        if not target_keywords:
            return [], [], 100.0

        # 使用 jieba 分词
        words = set(jieba.cut(text))

        # 匹配关键词
        keyword_hits = []
        keyword_misses = []

        for keyword in target_keywords:
            # 支持部分匹配
            if keyword in text or keyword in words:
                keyword_hits.append(keyword)
            else:
                keyword_misses.append(keyword)

        # 计算命中率
        total = len(target_keywords)
        hit_count = len(keyword_hits)
        keyword_score = (hit_count / total * 100) if total > 0 else 100.0

        return keyword_hits, keyword_misses, keyword_score

    def _analyze_structure(self, text: str) -> AnswerStructure:
        """分析回答结构 (STAR 法则)"""
        has_situation = self._check_patterns(text, STAR_PATTERNS["situation"])
        has_task = self._check_patterns(text, STAR_PATTERNS["task"])
        has_action = self._check_patterns(text, STAR_PATTERNS["action"])
        has_result = self._check_patterns(text, STAR_PATTERNS["result"])

        # 检查是否有量化结果
        has_quantified_result = any(
            re.search(pattern, text) for pattern in QUANTIFIED_RESULT_PATTERNS
        )

        # 计算段落数 (按句号、感叹号、问号分段)
        paragraphs = re.split(r'[。！？.!?]', text)
        paragraphs = [p.strip() for p in paragraphs if len(p.strip()) > 10]
        paragraph_count = len(paragraphs)

        # 计算 STAR 总分
        star_score = 0.0

        # 基础分 (每个维度 20 分)
        if has_situation:
            star_score += 20
        if has_task:
            star_score += 20
        if has_action:
            star_score += 20
        if has_result:
            star_score += 20

        # 量化结果加分
        if has_quantified_result:
            star_score += 10

        # 段落结构加分
        if paragraph_count >= 3:
            star_score += 10

        # 限制在 100 分以内
        star_score = min(star_score, 100.0)

        return AnswerStructure(
            star_score=star_score,
            has_situation=has_situation,
            has_task=has_task,
            has_action=has_action,
            has_result=has_result,
            paragraph_count=paragraph_count,
        )

    def _check_patterns(self, text: str, patterns: list[str]) -> bool:
        """检查文本是否匹配任一模式"""
        for pattern in patterns:
            if re.search(pattern, text):
                return True
        return False

    def _detect_repetitions(self, text: str) -> int:
        """检测重复词组"""
        # 使用 jieba 分词
        words = list(jieba.cut(text))

        # 检测连续重复 (2-gram, 3-gram)
        repetition_count = 0

        # 2-gram 重复
        for i in range(len(words) - 1):
            if words[i] == words[i + 1] and len(words[i]) > 1:
                repetition_count += 1

        # 3-gram 重复
        for i in range(len(words) - 2):
            if words[i] == words[i + 1] == words[i + 2] and len(words[i]) > 1:
                repetition_count += 1

        return repetition_count
