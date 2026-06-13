import { useRecorder } from '@/hooks/useRecorder'
import WaveformVisualizer from './WaveformVisualizer'
import { formatTime } from '@/utils/format'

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
    <div className="space-y-4 sm:space-y-6">
      {/* 波形可视化 */}
      <WaveformVisualizer
        analyser={getAnalyser()}
        isRecording={isRecording || isPaused}
      />

      {/* 计时器 */}
      <div className="text-center">
        <span className="text-4xl sm:text-5xl font-mono font-bold text-gray-800 tabular-nums">
          {formatTime(duration)}
        </span>
      </div>

      {/* 录音状态指示 */}
      {isRecording && !isPaused && (
        <div className="flex justify-center">
          <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-600 text-sm font-medium">录音中...</span>
          </div>
        </div>
      )}

      {isPaused && (
        <div className="flex justify-center">
          <div className="flex items-center space-x-2 bg-yellow-50 px-4 py-2 rounded-full">
            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
            <span className="text-yellow-600 text-sm font-medium">已暂停</span>
          </div>
        </div>
      )}

      {/* 录音控制按钮 */}
      <div className="flex justify-center">
        {!isRecording && !audioBlob && (
          <button
            onClick={startRecording}
            className="px-8 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-all duration-200 hover:shadow-lg active:scale-95"
          >
            🎤 开始录音
          </button>
        )}

        {isRecording && !isPaused && (
          <div className="flex space-x-3">
            <button
              onClick={pauseRecording}
              className="px-5 py-3 bg-yellow-500 text-white rounded-full font-medium hover:bg-yellow-600 transition-all duration-200 active:scale-95"
            >
              ⏸ 暂停
            </button>
            <button
              onClick={handleStop}
              className="px-5 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-all duration-200 active:scale-95"
            >
              ⏹ 停止
            </button>
          </div>
        )}

        {isRecording && isPaused && (
          <div className="flex space-x-3">
            <button
              onClick={resumeRecording}
              className="px-5 py-3 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 transition-all duration-200 active:scale-95"
            >
              ▶ 继续
            </button>
            <button
              onClick={handleStop}
              className="px-5 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-all duration-200 active:scale-95"
            >
              ⏹ 停止
            </button>
          </div>
        )}

        {audioBlob && (
          <div className="flex space-x-3">
            <button
              onClick={resetRecording}
              className="px-5 py-3 bg-gray-500 text-white rounded-full font-medium hover:bg-gray-600 transition-all duration-200 active:scale-95"
            >
              🔄 重新录制
            </button>
            <button
              onClick={handleUseRecording}
              className="px-5 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-all duration-200 active:scale-95"
            >
              ✅ 使用此录音
            </button>
          </div>
        )}
      </div>

      {/* 音频预览 */}
      {audioUrl && (
        <div className="flex justify-center">
          <audio src={audioUrl} controls className="w-full max-w-md rounded-lg" />
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="text-center text-red-500 bg-red-50 p-3 rounded-lg text-sm animate-fade-in">
          {error}
        </div>
      )}
    </div>
  )
}
