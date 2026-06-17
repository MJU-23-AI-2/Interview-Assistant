"""声学特征分析服务"""

import asyncio
import tempfile
import os
import numpy as np
import librosa
from models.schemas import AcousticFeatures, PauseEvent
from config import get_settings
from loguru import logger


class AcousticAnalyzer:
    """声学特征分析器"""

    def __init__(self):
        self.settings = get_settings()
        # 停顿检测阈值
        self.pause_threshold_s = 0.3  # 300ms 以上算停顿
        self.long_pause_threshold_s = 1.5  # 1500ms 以上算异常长停顿
        self.voice_top_db = 20  # 语音检测阈值(dB)，低于此值视为静音。默认30太高，很多正常音量检测不到

    async def analyze(self, audio_data: bytes) -> AcousticFeatures:
        """
        分析音频声学特征

        Args:
            audio_data: WAV 格式音频数据

        Returns:
            声学特征
        """
        # 在线程池中执行 librosa 分析 (避免阻塞事件循环)
        return await asyncio.to_thread(self._analyze_sync, audio_data)

    def _analyze_sync(self, audio_data: bytes) -> AcousticFeatures:
        """同步执行声学分析"""
        # 保存到临时文件
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(audio_data)
            tmp_path = tmp.name

        try:
            # 加载音频
            y, sr = librosa.load(tmp_path, sr=self.settings.SAMPLE_RATE)

            # 计算时长
            duration_s = len(y) / sr

            # 提取基频 (F0)
            pitch_contour = self._extract_pitch(y, sr)

            # 计算能量
            energy_contour = self._extract_energy(y, sr)

            # 检测有声/无声段
            voicing_ratio = self._calculate_voicing_ratio(y, sr)

            # 检测停顿
            pauses = self._detect_pauses(y, sr)

            # 计算音调统计
            pitch_values = pitch_contour[pitch_contour > 0]  # 过滤无声帧
            pitch_mean = float(np.mean(pitch_values)) if len(pitch_values) > 0 else 0.0
            pitch_std = float(np.std(pitch_values)) if len(pitch_values) > 0 else 0.0
            pitch_range = float(np.max(pitch_values) - np.min(pitch_values)) if len(pitch_values) > 0 else 0.0

            # 计算能量统计
            energy_mean = float(np.mean(energy_contour))
            energy_std = float(np.std(energy_contour))

            # 计算音量突变次数
            volume_sudden_changes = self._count_sudden_changes(energy_contour)

            # 计算停顿统计
            total_pause_ratio = sum(p.duration_s for p in pauses) / duration_s if duration_s > 0 else 0
            avg_pause_duration = np.mean([p.duration_s for p in pauses]) if pauses else 0

            # 语速需要 ASR 结果，这里先设为 0，后续由 scoring_service 计算
            speech_rate_wpm = 0.0
            speech_rate_per_second = 0.0

            logger.info(f"声学分析完成: 时长={duration_s:.2f}s, 停顿={len(pauses)}次, 音调均值={pitch_mean:.1f}Hz")

            return AcousticFeatures(
                speech_rate_wpm=speech_rate_wpm,
                speech_rate_per_second=speech_rate_per_second,
                pauses=pauses,
                total_pause_ratio=total_pause_ratio,
                avg_pause_duration=float(avg_pause_duration),
                pitch_mean=pitch_mean,
                pitch_std=pitch_std,
                pitch_range=pitch_range,
                pitch_contour=pitch_contour.tolist(),
                energy_mean=energy_mean,
                energy_std=energy_std,
                energy_contour=energy_contour.tolist(),
                volume_sudden_changes=volume_sudden_changes,
                duration_s=duration_s,
                voicing_ratio=voicing_ratio,
            )

        finally:
            # 清理临时文件
            try:
                os.unlink(tmp_path)
            except Exception as e:
                logger.warning(f"清理临时文件失败: {e}")

    def _extract_pitch(self, y: np.ndarray, sr: int) -> np.ndarray:
        """提取基频 (F0)"""
        # 使用 pyin 算法提取基频
        f0, voiced_flag, voiced_probs = librosa.pyin(
            y,
            fmin=60,  # 最低频率 (男声)
            fmax=500,  # 最高频率 (女声)
            sr=sr,
        )

        # 填充 NaN 值
        f0 = np.nan_to_num(f0, nan=0.0)

        return f0

    def _extract_energy(self, y: np.ndarray, sr: int) -> np.ndarray:
        """提取能量 (RMS)"""
        rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
        return rms

    def _calculate_voicing_ratio(self, y: np.ndarray, sr: int) -> float:
        """计算有声段占比"""
        # 使用 librosa.effects.split 检测有声段
        intervals = librosa.effects.split(y, top_db=self.voice_top_db)

        if len(intervals) == 0:
            logger.warning("未检测到有声段，尝试降低阈值")
            intervals = librosa.effects.split(y, top_db=15)  # 再降低阈值尝试
            if len(intervals) == 0:
                return 0.0

        # 计算有声段总时长
        voiced_samples = sum(end - start for start, end in intervals)
        total_samples = len(y)

        return float(voiced_samples / total_samples)

    def _detect_pauses(self, y: np.ndarray, sr: int) -> list[PauseEvent]:
        """检测停顿"""
        # 获取有声段间隔
        intervals = librosa.effects.split(y, top_db=self.voice_top_db)

        if len(intervals) <= 1:
            logger.warning(f"只检测到 {len(intervals)} 个有声段，无法计算停顿。尝试降低阈值...")
            intervals = librosa.effects.split(y, top_db=15)
            if len(intervals) <= 1:
                logger.warning("降低阈值后仍无法检测到多个有声段，停顿数=0")

        pauses = []
        for i in range(len(intervals) - 1):
            # 计算两个有声段之间的间隔
            pause_start = intervals[i][1] / sr
            pause_end = intervals[i + 1][0] / sr
            pause_duration = pause_end - pause_start

            # 只记录超过阈值的停顿
            if pause_duration >= self.pause_threshold_s:
                pauses.append(PauseEvent(
                    start_s=pause_start,
                    end_s=pause_end,
                    duration_s=pause_duration,
                    is_natural=pause_duration < self.long_pause_threshold_s,
                ))

        logger.info(f"停顿检测: {len(intervals)} 个有声段 → {len(pauses)} 个停顿")
        return pauses

    def _count_sudden_changes(self, energy_contour: np.ndarray) -> int:
        """计算音量突变次数"""
        if len(energy_contour) < 2:
            return 0

        # 计算能量差分
        diff = np.abs(np.diff(energy_contour))

        # 计算阈值 (均值 + 2 标准差)
        threshold = np.mean(diff) + 2 * np.std(diff)

        # 统计突变次数
        sudden_changes = np.sum(diff > threshold)

        return int(sudden_changes)
