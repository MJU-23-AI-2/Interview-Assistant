"""配置管理模块"""

from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache

# 项目根目录 (backend 的上一级)
_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """应用配置"""

    # 应用基础配置
    APP_NAME: str = "面试助手"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # 服务器配置
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS 配置
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    # MIMO API 配置
    MIMO_API_KEY: str = ""
    MIMO_BASE_URL: str = "https://api.xiaomimimo.com"
    MIMO_LLM_MODEL: str = "mimo-v2.5-pro"  # 文本生成模型

    # ffmpeg 路径 (Windows)
    FFMPEG_PATH: str = "ffmpeg"

    # 音频配置
    SAMPLE_RATE: int = 16000
    MAX_AUDIO_SIZE_MB: int = 50

    model_config = {"env_file": str(_ROOT / ".env"), "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    """获取配置单例"""
    return Settings()
