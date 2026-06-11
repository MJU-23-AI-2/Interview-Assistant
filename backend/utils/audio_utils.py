"""音频格式转换工具"""

import asyncio
import tempfile
import os
from pathlib import Path
from config import get_settings
from loguru import logger


async def convert_to_wav(audio_data: bytes) -> bytes:
    """
    将音频转换为 WAV 格式 (16kHz, 单声道, 16bit)

    Args:
        audio_data: 原始音频数据 (WebM/OGG/WAV)

    Returns:
        WAV 格式的音频数据
    """
    settings = get_settings()

    # 创建临时文件
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as input_file:
        input_file.write(audio_data)
        input_path = input_file.name

    output_path = input_path.replace(".webm", ".wav")

    try:
        # 调用 ffmpeg 转换
        cmd = [
            settings.FFMPEG_PATH,
            "-i", input_path,
            "-ar", str(settings.SAMPLE_RATE),
            "-ac", "1",
            "-sample_fmt", "s16",
            "-y",  # 覆盖输出文件
            output_path,
        ]

        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )

        stdout, stderr = await process.communicate()

        if process.returncode != 0:
            error_msg = stderr.decode("utf-8", errors="ignore")
            logger.error(f"ffmpeg 转换失败: {error_msg}")
            raise RuntimeError(f"音频格式转换失败: {error_msg}")

        # 读取转换后的 WAV 数据
        with open(output_path, "rb") as f:
            wav_data = f.read()

        logger.info(f"音频转换完成: {len(audio_data)} -> {len(wav_data)} bytes")
        return wav_data

    finally:
        # 清理临时文件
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
