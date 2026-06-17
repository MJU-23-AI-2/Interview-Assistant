"""音频格式转换工具"""

import asyncio
import subprocess
import tempfile
import os
from pathlib import Path
from config import get_settings
from loguru import logger


def _run_ffmpeg_sync(input_path: str, output_path: str, ffmpeg_path: str, sample_rate: int) -> bytes:
    """同步执行 ffmpeg 转换（在 asyncio.to_thread 中运行，兼容 Windows）"""
    cmd = [
        ffmpeg_path,
        "-i", input_path,
        "-ar", str(sample_rate),
        "-ac", "1",
        "-sample_fmt", "s16",
        "-y",
        output_path,
    ]

    result = subprocess.run(cmd, capture_output=True)

    if result.returncode != 0:
        error_msg = result.stderr.decode("utf-8", errors="ignore")
        logger.error(f"ffmpeg 转换失败: {error_msg}")
        raise RuntimeError(f"音频格式转换失败: {error_msg}")

    with open(output_path, "rb") as f:
        wav_data = f.read()

    logger.info(f"音频转换完成: {output_path} -> {len(wav_data)} bytes")
    return wav_data


async def convert_to_wav(audio_data: bytes) -> bytes:
    """
    将音频转换为 WAV 格式 (16kHz, 单声道, 16bit)

    Args:
        audio_data: 原始音频数据 (WebM/OGG/WAV)

    Returns:
        WAV 格式的音频数据
    """
    settings = get_settings()

    # 写入临时输入文件
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
        f.write(audio_data)
        input_path = f.name

    output_path = input_path.replace(".webm", ".wav")

    try:
        # asyncio.to_thread 兼容 Windows ProactorEventLoop
        return await asyncio.to_thread(
            _run_ffmpeg_sync,
            input_path,
            output_path,
            settings.FFMPEG_PATH,
            settings.SAMPLE_RATE,
        )
    finally:
        for path in [input_path, output_path]:
            try:
                if os.path.exists(path):
                    os.unlink(path)
            except Exception as e:
                logger.warning(f"清理临时文件失败: {path}, {e}")


def get_audio_duration(audio_path: str) -> float:
    """
    获取音频时长(秒)

    Args:
        audio_path: 音频文件路径

    Returns:
        时长(秒)
    """
    import wave

    with wave.open(audio_path, "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        duration = frames / rate
        return duration
