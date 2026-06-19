"""异步任务管理器"""

import asyncio
from typing import Optional
from models.schemas import (
    AnalysisMode,
    JobResponse,
    JobProgress,
    JobStatus,
    AnalysisResult,
)
from loguru import logger


class TaskManager:
    """管理分析任务的生命周期"""

    def __init__(self):
        self._jobs: dict[str, JobResponse] = {}
        self._tasks: dict[str, asyncio.Task] = {}

    def create_task(
        self,
        job_id: str,
        audio_data: bytes,
        mode: AnalysisMode,
        job_title: Optional[str] = None,
        target_keywords: Optional[list[str]] = None,
    ):
        """创建并启动分析任务"""
        # 初始化任务状态
        self._jobs[job_id] = JobResponse(
            job_id=job_id,
            status=JobStatus.PROCESSING,
            progress=JobProgress(),
        )

        # 启动异步任务
        task = asyncio.create_task(
            self._run_analysis(job_id, audio_data, mode, job_title, target_keywords)
        )
        self._tasks[job_id] = task

    def get_job(self, job_id: str) -> Optional[JobResponse]:
        """获取任务状态"""
        return self._jobs.get(job_id)

    async def _run_analysis(
        self,
        job_id: str,
        audio_data: bytes,
        mode: AnalysisMode,
        job_title: Optional[str],
        target_keywords: Optional[list[str]],
    ):
        """执行分析任务"""
        try:
            job = self._jobs[job_id]

            # 阶段 1: 音频预处理 + ASR + 声学分析 (并行)
            job.progress.asr = "running"
            job.progress.acoustic = "running"

            from utils.audio_utils import convert_to_wav
            from services.asr_service import MimoASR
            from services.acoustic_service import AcousticAnalyzer

            # 转换音频格式
            wav_data = await convert_to_wav(audio_data)

            # 并行执行 ASR 和声学分析
            asr_provider = MimoASR()
            acoustic_analyzer = AcousticAnalyzer()

            asr_task = asyncio.create_task(asr_provider.recognize(wav_data))
            acoustic_task = asyncio.create_task(acoustic_analyzer.analyze(wav_data))

            asr_result, acoustic_features = await asyncio.gather(asr_task, acoustic_task)

            job.progress.asr = "done"
            job.progress.acoustic = "done"

            # 阶段 2: NLP 分析 (依赖 ASR 结果)
            job.progress.nlp = "running"

            from services.nlp_service import NLPAnalyzer

            nlp_analyzer = NLPAnalyzer()
            nlp_features = await nlp_analyzer.analyze(
                text=asr_result.text,
                mode=mode,
                target_keywords=target_keywords,
                job_title=job_title,
            )

            job.progress.nlp = "done"

            # 阶段 3: LLM 内容评估 (与算法评分并行)
            job.progress.llm = "running"

            from services.llm_scoring_service import get_llm_scoring_service

            llm_service = get_llm_scoring_service()
            llm_evaluation = await llm_service.evaluate(
                text=asr_result.text,
                acoustic=acoustic_features,
                nlp=nlp_features,
                mode=mode,
                job_title=job_title,
                target_keywords=target_keywords,
            )

            job.progress.llm = "done"

            # 阶段 4: 混合综合评分 (算法声学 + LLM 内容)
            job.progress.scoring = "running"

            from services.scoring_service import ScoringEngine

            scoring_engine = ScoringEngine()
            result = scoring_engine.score(
                acoustic=acoustic_features,
                nlp=nlp_features,
                asr=asr_result,
                mode=mode,
                llm_evaluation=llm_evaluation,
            )

            job.progress.scoring = "done"

            # 更新任务状态
            job.status = JobStatus.COMPLETED
            job.result = result

            logger.info(f"任务 {job_id} 完成，总分: {result.overall_score}")

        except Exception as e:
            import traceback
            logger.error(f"任务 {job_id} 失败: {e}\n{traceback.format_exc()}")
            job = self._jobs.get(job_id)
            if job:
                job.status = JobStatus.FAILED
                job.error = str(e) if str(e) else type(e).__name__

        finally:
            # 清理任务引用
            self._tasks.pop(job_id, None)
