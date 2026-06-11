import { useRecorder } from '@/hooks/useRecorder'
import WaveformVisualizer from './WaveformVisualizer'

interface AudioRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
}

export default function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const {
    isRecording,
    isPaused,
    duration,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
    getAnalyser,
  } = useRecorder()

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // 处理录音完成
  const handleStop = () => {
    stopRecording()
  }

  // 处理使用录音
  const handleUseRecording = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob)
    }
  }

  return (
    <div className="space-y-6">
      {/* 波形可视化 */}
      <WaveformVisualizer
        analyser={getAnalyser()}
        isRecording={isRecording}
      />

      {/* 计时器 */}
      <div className="text-center">
        <span className="text-5xl font-mono font-bold text-gray-800">
          {formatTime(duration)}
        </span>
      </div>

      {/* 录音控制按钮 */}
      <div className="flex justify-center space-x-4">
        {!isRecording && !audioBlob && (
          <button
            onClick={startRecording}
            className="px-8 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-colors"
          >
            🎤 开始录音
          </button>
        )}

        {isRecording && !isPaused && (
          <>
            <button
              onClick={pauseRecording}
              className="px-6 py-3 bg-yellow-500 text-white rounded-full font-medium hover:bg-yellow-600 transition-colors"
            >
              ⏸ 暂停
            </button>
            <button
              onClick={handleStop}
              className="px-6 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-colors"
            >
              ⏹ 停止
            </button>
          </>
        )}

        {isRecording && isPaused && (
          <>
            <button
              onClick={resumeRecording}
              className="px-6 py-3 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 transition-colors"
            >
              ▶ 继续
            </button>
            <button
              onClick={handleStop}
              className="px-6 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-colors"
            >
              ⏹ 停止
            </button>
          </>
        )}

        {audioBlob && (
          <>
            <button
              onClick={resetRecording}
              className="px-6 py-3 bg-gray-500 text-white rounded-full font-medium hover:bg-gray-600 transition-colors"
            >
              🔄 重新录制
            </button>
            <button
              onClick={handleUseRecording}
              className="px-6 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-colors"
            >
              ✅ 使用此录音
            </button>
          </>
        )}
      </div>

      {/* 音频预览 */}
      {audioUrl && (
        <div className="flex justify-center">
          <audio src={audioUrl} controls className="w-full max-w-md" />
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="text-center text-red-500 bg-red-50 p-3 rounded-lg">
          {error}
        </div>
      )}
    </div>
  )
}
