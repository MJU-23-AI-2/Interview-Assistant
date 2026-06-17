"""实时分析 WebSocket 路由"""

import asyncio
import json
import io
import wave
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from loguru import logger

from services.asr_service import MimoASR
from services.acoustic_service import AcousticAnalyzer
from services.nlp_service import NLPAnalyzer
from services.scoring_service import ScoringEngine
from models.schemas import AnalysisMode

router = APIRouter()


class RealtimeSession:
    """实时分析会话"""

    def __init__(self, websocket: WebSocket, mode: str, job_title: str = None, keywords: list[str] = None):
        self.websocket = websocket
        self.mode = AnalysisMode.INTERVIEW if mode == "interview" else AnalysisMode.SPEECH
        self.job_title = job_title
        self.keywords = keywords or []

        # 音频缓冲区
        self.audio_buffer = bytearray()
        self.sample_rate = 16000
        self.channels = 1
        self.sample_width = 2  # 16-bit

        # 分析服务
        self.asr = MimoASR()
        self.acoustic = AcousticAnalyzer()
        self.nlp = NLPAnalyzer()
        self.scoring = ScoringEngine()

        # 状态
        self.total_text = ""
        self.segment_count = 0
        self.is_running = True

    def add_audio_chunk(self, chunk: bytes):
        """添加音频数据块"""
        self.audio_buffer.extend(chunk)

    def get_buffer_duration(self) -> float:
        """获取缓冲区音频时长(秒)"""
        bytes_per_second = self.sample_rate * self.channels * self.sample_width
        return len(self.audio_buffer) / bytes_per_second

    def get_buffer_wav(self) -> bytes:
        """将缓冲区数据转换为 WAV 格式"""
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as wf:
            wf.setnchannels(self.channels)
            wf.setsampwidth(self.sample_width)
            wf.setframerate(self.sample_rate)
            wf.writeframes(bytes(self.audio_buffer))
        return buffer.getvalue()

    async def process_segment(self):
        """处理当前缓冲区的音频片段"""
        min_bytes = self.sample_rate * self.channels * self.sample_width  # 至少 1 秒
        if len(self.audio_buffer) < min_bytes:
            logger.debug(f"缓冲区不足 1 秒，跳过 ({len(self.audio_buffer)}/{min_bytes})")
            return None

        wav_data = self.get_buffer_wav()
        self.segment_count += 1

        logger.info(f"处理片段 #{self.segment_count}, 时长: {self.get_buffer_duration():.1f}s, 大小: {len(wav_data)} bytes")

        # 并行执行 ASR 和声学分析
        asr_task = asyncio.create_task(self.asr.recognize(wav_data, language="zh"))
        acoustic_task = asyncio.create_task(self.acoustic.analyze(wav_data))

        try:
            asr_result, acoustic_features = await asyncio.gather(asr_task, acoustic_task)
        except Exception as e:
            logger.error(f"片段 #{self.segment_count} 分析失败: {e}")
            return {
                "type": "error",
                "segment_id": self.segment_count,
                "message": f"分析失败: {str(e)}"
            }

        # 累积文本
        self.total_text += asr_result.text

        # NLP 分析 (基于累积文本)
        nlp_features = await self.nlp.analyze(
            text=self.total_text,
            mode=self.mode,
            target_keywords=self.keywords if self.keywords else None,
            job_title=self.job_title
        )

        # 计算实时分数
        result = self.scoring.score(
            acoustic=acoustic_features,
            nlp=nlp_features,
            asr=asr_result,
            mode=self.mode
        )

        return {
            "type": "analysis_update",
            "segment_id": self.segment_count,
            "segment_text": asr_result.text,
            "full_text": self.total_text,
            "duration": self.get_buffer_duration(),
            "scores": {
                "overall": round(result.overall_score, 1),
                "confidence": round(result.confidence_score, 1),
                "speed": round(result.speed_score, 1),
                "pause": round(result.pause_score, 1),
                "filler": round(result.filler_score, 1),
                "pitch": round(result.pitch_score, 1),
                "energy": round(result.energy_score, 1),
                "structure": round(result.structure_score, 1) if result.structure_score else None,
                "keyword": round(result.keyword_score, 1) if result.keyword_score else None,
            },
            "acoustic": {
                "speech_rate_wpm": round(result.acoustic.speech_rate_wpm, 1),
                "pitch_mean": round(acoustic_features.pitch_mean, 1),
                "energy_mean": round(acoustic_features.energy_mean, 4),
                "pause_count": len(acoustic_features.pauses),
                "voicing_ratio": round(acoustic_features.voicing_ratio, 3),
            },
            "nlp": {
                "filler_count": len(nlp_features.filler_words),
                "filler_ratio": round(nlp_features.filler_ratio, 4),
                "keyword_hits": nlp_features.keyword_hits,
                "keyword_misses": nlp_features.keyword_misses,
            },
            "suggestions": result.suggestions,
        }

    async def finalize(self):
        """完成分析，返回最终结果"""
        # 处理剩余的音频数据
        if len(self.audio_buffer) > 0:
            final_result = await self.process_segment()
            if final_result:
                final_result["type"] = "final_result"
                return final_result

        return {
            "type": "final_result",
            "segment_id": self.segment_count,
            "full_text": self.total_text,
            "message": "分析完成"
        }


@router.websocket("/ws/realtime")
async def realtime_analysis(websocket: WebSocket):
    """实时分析 WebSocket 端点

    协议:
    - 客户端发送:
      - 二进制: 音频数据块 (PCM 16-bit, 16kHz, mono)
      - 文本 JSON: 控制命令
        - {"action": "config", "mode": "speech|interview", "job_title": "...", "keywords": [...]}
        - {"action": "finalize"} - 结束录音，返回最终结果
        - {"action": "reset"} - 重置会话

    - 服务端发送:
      - JSON: 分析结果更新
  """
    await websocket.accept()
    session = None

    # 分析处理间隔 (秒) - AudioWorklet 每 0.5 秒发送一次，3 秒处理一次
    PROCESS_INTERVAL = 3.0

    try:
        while True:
            message = await websocket.receive()

            if message["type"] == "websocket.disconnect":
                logger.info("客户端主动断开连接")
                break

            if message["type"] == "websocket.receive":
                if "bytes" in message:
                    # 接收音频数据
                    audio_chunk = message["bytes"]

                    if session is None:
                        # 自动创建会话 (默认演讲模式)
                        session = RealtimeSession(websocket, "speech")

                    session.add_audio_chunk(audio_chunk)

                    # 检查是否需要处理
                    if session.get_buffer_duration() >= PROCESS_INTERVAL:
                        result = await session.process_segment()
                        if result:
                            await websocket.send_json(result)
                            # 清空缓冲区
                            session.audio_buffer.clear()

                elif "text" in message:
                    # 接收控制命令
                    try:
                        cmd = json.loads(message["text"])
                        action = cmd.get("action")

                        if action == "config":
                            # 配置会话
                            session = RealtimeSession(
                                websocket=websocket,
                                mode=cmd.get("mode", "speech"),
                                job_title=cmd.get("job_title"),
                                keywords=cmd.get("keywords", [])
                            )
                            await websocket.send_json({
                                "type": "config_ok",
                                "message": "会话已配置"
                            })

                        elif action == "finalize":
                            # 完成分析
                            if session:
                                result = await session.finalize()
                                await websocket.send_json(result)
                                session = None

                        elif action == "reset":
                            # 重置会话
                            session = None
                            await websocket.send_json({
                                "type": "reset_ok",
                                "message": "会话已重置"
                            })

                    except json.JSONDecodeError:
                        await websocket.send_json({
                            "type": "error",
                            "message": "无效的 JSON 命令"
                        })

    except WebSocketDisconnect:
        logger.info("WebSocket 客户端断开")
    except Exception as e:
        logger.error(f"WebSocket 错误: {e}")
        try:
            await websocket.send_json({
                "type": "error",
                "message": str(e)
            })
        except:
            pass
