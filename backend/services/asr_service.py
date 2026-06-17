"""ASR 语音识别服务 - MIMO V2.5 ASR"""

import asyncio
import base64
import json
import httpx
from models.schemas import ASRResult, ASRSegment
from config import get_settings
from loguru import logger


class MimoASR:
    """MIMO V2.5 ASR 语音识别

    使用 OpenAI 兼容的 Chat Completions API
    文档: https://platform.xiaomimimo.com/docs/zh-CN/api/audio/Speech-Recognition
    """

    def __init__(self):
        self.settings = get_settings()
        self.api_key = self.settings.MIMO_API_KEY
        self.base_url = self.settings.MIMO_BASE_URL
        self.model = "mimo-v2.5-asr"

    async def recognize(self, audio_data: bytes, language: str = "zh") -> ASRResult:
        """
        识别音频 (非流式)

        Args:
            audio_data: WAV 或 MP3 格式音频数据
            language: 语言代码 ("zh", "en", "auto")

        Returns:
            ASR 识别结果
        """
        # Base64 编码音频
        audio_base64 = base64.b64encode(audio_data).decode("utf-8")
        data_url = f"data:audio/wav;base64,{audio_base64}"

        # 构造请求
        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "input_audio",
                            "input_audio": {
                                "data": data_url
                            }
                        }
                    ]
                }
            ],
            "asr_options": {
                "language": language
            },
            "stream": False
        }

        headers = {
            "api-key": self.api_key,
            "Content-Type": "application/json"
        }

        # 发送请求
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.base_url}/v1/chat/completions",
                headers=headers,
                json=payload
            )

            if response.status_code != 200:
                logger.error(f"MIMO ASR 请求失败 ({response.status_code}): {response.text[:500]}")
                response.raise_for_status()

            result = response.json()

        # 解析响应
        try:
            text = result["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as e:
            logger.error(f"MIMO ASR 响应格式异常: {json.dumps(result, ensure_ascii=False)[:500]}")
            raise RuntimeError(f"ASR 响应解析失败: {e}") from e
        usage = result.get("usage", {})
        audio_seconds = usage.get("seconds", 0)

        logger.info(f"MIMO ASR 识别完成: {len(text)} 字, 音频时长 {audio_seconds}s")

        return ASRResult(
            text=text,
            segments=[
                ASRSegment(
                    start_ms=0,
                    end_ms=audio_seconds * 1000,
                    text=text,
                    confidence=0.95
                )
            ],
            confidence=0.95
        )

    async def recognize_stream(self, audio_data: bytes, language: str = "zh"):
        """
        识别音频 (流式)

        Args:
            audio_data: WAV 或 MP3 格式音频数据
            language: 语言代码

        Yields:
            识别结果的文本片段
        """
        # Base64 编码音频
        audio_base64 = base64.b64encode(audio_data).decode("utf-8")
        data_url = f"data:audio/wav;base64,{audio_base64}"

        # 构造请求
        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "input_audio",
                            "input_audio": {
                                "data": data_url
                            }
                        }
                    ]
                }
            ],
            "asr_options": {
                "language": language
            },
            "stream": True
        }

        headers = {
            "api-key": self.api_key,
            "Content-Type": "application/json"
        }

        # 流式请求
        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/v1/chat/completions",
                headers=headers,
                json=payload
            ) as response:
                response.raise_for_status()

                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]
                        if data.strip() == "[DONE]":
                            break

                        try:
                            chunk = json.loads(data)
                            delta = chunk["choices"][0].get("delta", {})
                            content = delta.get("content", "")
                            if content:
                                yield content
                        except json.JSONDecodeError:
                            continue


def get_asr_provider() -> MimoASR:
    """获取 ASR 提供商"""
    return MimoASR()
