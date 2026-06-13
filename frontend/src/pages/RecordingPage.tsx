import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AudioRecorder from '@/components/Recorder/AudioRecorder'
import JobSelector from '@/components/Interview/JobSelector'
import LiveAnalysisPanel from '@/components/Report/LiveAnalysisPanel'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useRealtimeAnalysis } from '@/hooks/useRealtimeAnalysis'
import { useAnalysis } from '@/hooks/useAnalysis'
import { formatTime } from '@/utils/format'

export default function RecordingPage() {
  const { mode } = useParams<{ mode: string }>()
  const navigate = useNavigate()

  const isInterviewMode = mode === 'interview'

  // 实时分析
  const realtime = useRealtimeAnalysis()

  // 文件上传分析 (备选)
  const fileAnalysis = useAnalysis()

  const [selectedJobTitle, setSelectedJobTitle] = useState<string | null>(null)
  const [keywords, setKeywords] = useState<string[]>([])
  const [inputMethod, setInputMethod] = useState<'realtime' | 'file'>('realtime')

  // 连接 WebSocket
  useEffect(() => {
    if (inputMethod === 'realtime') {
      realtime.connect(
        isInterviewMode ? 'interview' : 'speech',
        selectedJobTitle || undefined,
        keywords.length > 0 ? keywords : undefined
      )
    }
    return () => {
      if (inputMethod === 'realtime') {
        realtime.disconnect()
      }
    }
  }, [inputMethod, isInterviewMode]) // 只在模式切换时重连

  // 处理实时录音开始
  const handleRealtimeStart = useCallback(async () => {
    if (!realtime.isConnected) {
      realtime.connect(
        isInterviewMode ? 'interview' : 'speech',
        selectedJobTitle || undefined,
        keywords.length > 0 ? keywords : undefined
      )
      // 等待连接建立
      await new Promise<void>((resolve) => {
        const check = setInterval(() => {
          if (realtime.isConnected) {
            clearInterval(check)
            resolve()
          }
        }, 100)
        // 超时 5 秒
        setTimeout(() => {
          clearInterval(check)
          resolve()
        }, 5000)
      })
    }
    if (realtime.isConnected) {
      await realtime.startRecording()
    }
  }, [realtime, isInterviewMode, selectedJobTitle, keywords])

  // 处理实时录音停止
  const handleRealtimeStop = useCallback(async () => {
    await realtime.stopRecording()
  }, [realtime])

  // 处理文件上传完成
  const handleFileRecordingComplete = useCallback(async (audioBlob: Blob) => {
    try {
      await fileAnalysis.submit(
        audioBlob,
        isInterviewMode ? 'interview' : 'speech',
        selectedJobTitle || undefined,
        keywords.length > 0 ? keywords : undefined
      )
    } catch (err) {
      console.error('提交分析失败:', err)
    }
  }, [fileAnalysis, isInterviewMode, selectedJobTitle, keywords])

  // 文件分析完成跳转 (使用 useEffect 避免渲染期间导航)
  const hasNavigatedRef = useRef(false)
  useEffect(() => {
    if (fileAnalysis.job?.status === 'completed' && fileAnalysis.job.result && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true
      navigate(`/report/${fileAnalysis.job.job_id}`)
    }
  }, [fileAnalysis.job, navigate])

  // 录音中离开页面警告
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (realtime.isRecording || fileAnalysis.isAnalyzing) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [realtime.isRecording, fileAnalysis.isAnalyzing])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* 标题栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          {isInterviewMode ? '💼 面试模拟' : '🎯 演讲练习'}
        </h1>

        {/* 输入方式切换 */}
        <div className="flex bg-gray-100 rounded-lg p-1 self-start sm:self-auto">
          <button
            onClick={() => setInputMethod('realtime')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              inputMethod === 'realtime'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            🎙️ 实时分析
          </button>
          <button
            onClick={() => setInputMethod('file')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              inputMethod === 'file'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📁 文件上传
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 左侧：面试设置 (仅面试模式) */}
        {isInterviewMode && (
          <div className="lg:col-span-1 order-2 lg:order-1">
            <JobSelector
              selectedJobTitle={selectedJobTitle}
              onJobTitleChange={setSelectedJobTitle}
              onKeywordsChange={setKeywords}
            />
          </div>
        )}

        {/* 中间：录音控制 */}
        <div className={isInterviewMode ? 'lg:col-span-1 order-1 lg:order-2' : 'lg:col-span-1 order-1'}>
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
            {inputMethod === 'realtime' ? (
              /* 实时录音模式 */
              <div className="space-y-6">
                {/* 连接状态 */}
                <div className="flex items-center justify-center space-x-2">
                  <div className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                    realtime.isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                  }`} />
                  <span className="text-sm text-gray-500">
                    {realtime.isConnected ? '已连接' : '未连接'}
                  </span>
                </div>

                {/* 计时器 */}
                <div className="text-center">
                  <span className="text-4xl sm:text-5xl font-mono font-bold text-gray-800 tabular-nums">
                    {formatTime(realtime.duration)}
                  </span>
                </div>

                {/* 录音状态指示 */}
                {realtime.isRecording && (
                  <div className="flex justify-center">
                    <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-red-600 text-sm font-medium">录音中...</span>
                    </div>
                  </div>
                )}

                {/* 控制按钮 */}
                <div className="flex justify-center">
                  {!realtime.isRecording ? (
                    <button
                      onClick={handleRealtimeStart}
                      disabled={!realtime.isConnected}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg active:scale-95"
                    >
                      🎤 开始录音
                    </button>
                  ) : (
                    <button
                      onClick={handleRealtimeStop}
                      className="px-8 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-all duration-200 hover:shadow-lg active:scale-95"
                    >
                      ⏹ 停止录音
                    </button>
                  )}
                </div>

                {/* 错误提示 */}
                {realtime.error && (
                  <div className="text-center text-red-500 bg-red-50 p-3 rounded-lg text-sm">
                    {realtime.error}
                  </div>
                )}
              </div>
            ) : (
              /* 文件上传模式 */
              fileAnalysis.isAnalyzing ? (
                <div className="py-8 sm:py-12">
                  <LoadingSpinner size="lg" text="正在分析中，请稍候..." />
                  {fileAnalysis.job?.progress && (
                    <div className="mt-6 space-y-3 max-w-xs mx-auto">
                      <ProgressItem label="语音识别" status={fileAnalysis.job.progress.asr} />
                      <ProgressItem label="声学分析" status={fileAnalysis.job.progress.acoustic} />
                      <ProgressItem label="文本分析" status={fileAnalysis.job.progress.nlp} />
                      <ProgressItem label="综合评分" status={fileAnalysis.job.progress.scoring} />
                    </div>
                  )}
                </div>
              ) : (
                <AudioRecorder onRecordingComplete={handleFileRecordingComplete} />
              )
            )}

            {fileAnalysis.error && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-center text-sm">
                {fileAnalysis.error}
              </div>
            )}
          </div>
        </div>

        {/* 右侧：实时分析面板 */}
        <div className={isInterviewMode ? 'lg:col-span-1 order-3' : 'lg:col-span-2 order-2'}>
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-base sm:text-lg font-medium text-gray-700 mb-4">📊 实时分析</h2>
            <LiveAnalysisPanel
              update={realtime.latestUpdate}
              isRecording={realtime.isRecording}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// 进度项组件
function ProgressItem({ label, status }: { label: string; status: string }) {
  const statusMap: Record<string, { icon: string; color: string }> = {
    pending: { icon: '⏳', color: 'text-gray-400' },
    running: { icon: '🔄', color: 'text-blue-500' },
    done: { icon: '✅', color: 'text-green-500' },
  }

  const { icon, color } = statusMap[status] || statusMap.pending

  return (
    <div className={`flex items-center justify-between p-2 rounded-lg transition-colors duration-300 ${color}`}>
      <span className="text-sm">{label}</span>
      <span className={`text-lg ${status === 'running' ? 'animate-spin' : ''}`}>{icon}</span>
    </div>
  )
}
