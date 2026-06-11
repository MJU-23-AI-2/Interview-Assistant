"""分析相关路由"""

import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional

from models.schemas import (
    AnalysisMode,
    JobResponse,
    JobProgress,
    JobStatus,
    AnalysisResult,
    KeywordPreset,
)
from services.task_manager import TaskManager

router = APIRouter()

# 任务管理器单例
task_manager = TaskManager()

# 关键词预设数据
KEYWORD_PRESETS: list[KeywordPreset] = [
    KeywordPreset(
        job_title="Java后端开发",
        keywords=["微服务", "Spring", "分布式", "高并发", "JVM", "MySQL", "Redis", "消息队列", "设计模式", "性能优化"],
    ),
    KeywordPreset(
        job_title="Python开发",
        keywords=["Django", "Flask", "FastAPI", "异步", "协程", "数据处理", "爬虫", "自动化", "测试", "部署"],
    ),
    KeywordPreset(
        job_title="前端开发",
        keywords=["React", "Vue", "TypeScript", "组件化", "状态管理", "性能优化", "响应式", "Webpack", "工程化"],
    ),
    KeywordPreset(
        job_title="产品经理",
        keywords=["需求分析", "用户画像", "数据驱动", "A/B测试", "竞品分析", "MVP", "用户体验", "商业化", "增长"],
    ),
    KeywordPreset(
        job_title="数据分析师",
        keywords=["SQL", "Python", "数据清洗", "可视化", "统计分析", "机器学习", "业务理解", "指标体系", "A/B测试"],
    ),
    KeywordPreset(
        job_title="算法工程师",
        keywords=["深度学习", "机器学习", "模型优化", "特征工程", "PyTorch", "TensorFlow", "论文复现", "业务落地"],
    ),
]


@router.post("/analyze", response_model=JobResponse, status_code=202)
async def submit_analysis(
    audio: UploadFile = File(description="音频文件 (WebM/WAV/OGG)"),
    mode: AnalysisMode = Form(description="分析模式"),
    job_title: Optional[str] = Form(default=None, description="面试岗位"),
    target_keywords: Optional[str] = Form(default=None, description="自定义关键词(逗号分隔)"),
):
    """提交分析任务"""
    # 验证文件类型
    allowed_types = ["audio/webm", "audio/wav", "audio/ogg", "audio/x-wav", "video/webm"]
    if audio.content_type and audio.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"不支持的音频格式: {audio.content_type}")

    # 读取音频数据
    audio_data = await audio.read()

    # 验证文件大小
    from config import get_settings
    settings = get_settings()
    max_size = settings.MAX_AUDIO_SIZE_MB * 1024 * 1024
    if len(audio_data) > max_size:
        raise HTTPException(status_code=400, detail=f"音频文件过大，最大支持 {settings.MAX_AUDIO_SIZE_MB}MB")

    # 解析关键词
    keywords = None
    if target_keywords:
        keywords = [kw.strip() for kw in target_keywords.split(",") if kw.strip()]

    # 生成任务 ID
    job_id = str(uuid.uuid4())

    # 创建并启动分析任务
    task_manager.create_task(
        job_id=job_id,
        audio_data=audio_data,
        mode=mode,
        job_title=job_title,
        target_keywords=keywords,
    )

    return JobResponse(
        job_id=job_id,
        status=JobStatus.PROCESSING,
        estimated_seconds=15,
    )


@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job_status(job_id: str):
    """查询任务状态"""
    job = task_manager.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="任务不存在")
    return job


@router.get("/presets/keywords", response_model=list[KeywordPreset])
async def get_keyword_presets():
    """获取岗位关键词预设"""
    return KEYWORD_PRESETS
