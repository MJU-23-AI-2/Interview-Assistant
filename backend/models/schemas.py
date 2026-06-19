"""Pydantic 数据模型"""

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class AnalysisMode(str, Enum):
    """分析模式"""
    SPEECH = "speech"
    INTERVIEW = "interview"


class JobStatus(str, Enum):
    """任务状态"""
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class PauseEvent(BaseModel):
    """停顿事件"""
    start_s: float = Field(description="开始时间(秒)")
    end_s: float = Field(description="结束时间(秒)")
    duration_s: float = Field(description="持续时间(秒)")
    is_natural: bool = Field(description="是否为自然停顿")


class FillerWord(BaseModel):
    """语气词"""
    word: str = Field(description="语气词")
    count: int = Field(description="出现次数")
    positions: list[float] = Field(description="出现位置(秒)")
    ratio: float = Field(description="占比")


class ASRSegment(BaseModel):
    """ASR 识别片段"""
    start_ms: int = Field(description="开始时间(毫秒)")
    end_ms: int = Field(description="结束时间(毫秒)")
    text: str = Field(description="识别文本")
    confidence: float = Field(default=1.0, description="置信度")


class ASRResult(BaseModel):
    """ASR 识别结果"""
    text: str = Field(description="完整文本")
    segments: list[ASRSegment] = Field(default=[], description="分段结果")
    confidence: float = Field(default=1.0, description="整体置信度")


class AcousticFeatures(BaseModel):
    """声学特征"""
    # 语速
    speech_rate_wpm: float = Field(description="字/分钟")
    speech_rate_per_second: float = Field(description="字/秒")

    # 停顿
    pauses: list[PauseEvent] = Field(default=[], description="停顿事件列表")
    total_pause_ratio: float = Field(description="停顿占总时长比")
    avg_pause_duration: float = Field(description="平均停顿长度(秒)")

    # 音调 (F0)
    pitch_mean: float = Field(description="平均基频(Hz)")
    pitch_std: float = Field(description="基频标准差")
    pitch_range: float = Field(description="音调范围")
    pitch_contour: list[float] = Field(default=[], description="逐帧音调曲线")

    # 能量
    energy_mean: float = Field(description="平均能量")
    energy_std: float = Field(description="能量标准差")
    energy_contour: list[float] = Field(default=[], description="逐帧能量曲线")
    volume_sudden_changes: int = Field(description="音量突变次数")

    # 综合
    duration_s: float = Field(description="总时长(秒)")
    voicing_ratio: float = Field(description="有声段占比")


class AnswerStructure(BaseModel):
    """回答结构 (STAR 法则)"""
    star_score: float = Field(description="STAR 总分 0-100")
    has_situation: bool = Field(description="是否有情境描述")
    has_task: bool = Field(description="是否有任务描述")
    has_action: bool = Field(description="是否有行动描述")
    has_result: bool = Field(description="是否有结果描述")
    paragraph_count: int = Field(description="段落数")


class NLPFeatures(BaseModel):
    """NLP 分析特征"""
    # 语气词检测
    filler_words: list[FillerWord] = Field(default=[], description="语气词列表")
    filler_ratio: float = Field(description="语气词占总字数比")

    # 关键词命中
    keyword_hits: list[str] = Field(default=[], description="命中的关键词")
    keyword_misses: list[str] = Field(default=[], description="未命中的关键词")
    keyword_score: float = Field(description="关键词命中率 0-100")

    # 回答结构分析
    structure: Optional[AnswerStructure] = Field(default=None, description="回答结构")

    # 文本统计
    total_chars: int = Field(description="总字数")
    avg_sentence_length: float = Field(description="平均句长")
    repetition_count: int = Field(description="重复词组数量")


class LLMEvaluation(BaseModel):
    """LLM 评估结果"""
    structure_score: float = Field(description="LLM 评估的回答结构评分 0-100")
    keyword_score: float = Field(description="LLM 评估的关键词/专业术语评分 0-100")
    content_score: float = Field(description="内容质量评分 0-100")
    confidence_score: float = Field(description="表达自信度评分 0-100")
    suggestions: list[str] = Field(default=[], description="LLM 生成的个性化改进建议")


class AnalysisResult(BaseModel):
    """综合分析结果"""
    # 各维度子分 (0-100)
    speed_score: float = Field(description="语速评分")
    pause_score: float = Field(description="停顿评分")
    filler_score: float = Field(description="语气词评分")
    pitch_score: float = Field(description="音调评分")
    energy_score: float = Field(description="能量评分")
    structure_score: Optional[float] = Field(default=None, description="回答结构评分")
    keyword_score: Optional[float] = Field(default=None, description="关键词命中评分")
    content_score: Optional[float] = Field(default=None, description="内容质量评分 (LLM)")
    confidence_score: float = Field(description="自信度评分")

    # 总分
    overall_score: float = Field(description="综合评分")

    # 详细数据
    acoustic: AcousticFeatures = Field(description="声学特征详情")
    nlp: NLPFeatures = Field(description="NLP 分析详情")
    transcript: str = Field(description="转写文本")

    # LLM 评估详情
    llm_evaluation: Optional[LLMEvaluation] = Field(default=None, description="LLM 评估详情")

    # 建议
    suggestions: list[str] = Field(default=[], description="改进建议列表")


class AnalysisRequest(BaseModel):
    """分析请求"""
    mode: AnalysisMode = Field(description="分析模式")
    job_title: Optional[str] = Field(default=None, description="面试岗位")
    target_keywords: Optional[list[str]] = Field(default=None, description="自定义关键词")


class JobProgress(BaseModel):
    """任务进度"""
    asr: str = Field(default="pending", description="ASR 状态")
    acoustic: str = Field(default="pending", description="声学分析状态")
    nlp: str = Field(default="pending", description="NLP 分析状态")
    llm: str = Field(default="pending", description="LLM 评估状态")
    scoring: str = Field(default="pending", description="评分状态")


class JobResponse(BaseModel):
    """任务响应"""
    job_id: str = Field(description="任务 ID")
    status: JobStatus = Field(description="任务状态")
    progress: Optional[JobProgress] = Field(default=None, description="进度")
    result: Optional[AnalysisResult] = Field(default=None, description="分析结果")
    error: Optional[str] = Field(default=None, description="错误信息")
    estimated_seconds: Optional[int] = Field(default=None, description="预计耗时(秒)")


class KeywordPreset(BaseModel):
    """关键词预设"""
    job_title: str = Field(description="岗位名称")
    keywords: list[str] = Field(description="关键词列表")
