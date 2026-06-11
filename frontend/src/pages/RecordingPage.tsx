import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AudioRecorder from '@/components/Recorder/AudioRecorder'
import JobSelector from '@/components/Interview/JobSelector'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAnalysis } from '@/hooks/useAnalysis'

export default function RecordingPage() {
  const { mode } = useParams<{ mode: string }>()
  const navigate = useNavigate()
  const { job, isAnalyzing, error, submit } = useAnalysis()

  const [selectedJobTitle, setSelectedJobTitle] = useState<string | null>(null)
  const [keywords, setKeywords] = useState<string[]>([])

  const isInterviewMode = mode === 'interview'

  // 处理录音完成
  const handleRecordingComplete = async (audioBlob: Blob) => {
    try {
      await submit(
        audioBlob,
        isInterviewMode ? 'interview' : 'speech',
        selectedJobTitle || undefined,
        keywords.length > 0 ? keywords : undefined
      )
    } catch (err) {
      console.error('提交分析失败:', err)
    }
  }

  // 监听任务完成，跳转到报告页
  if (job?.status === 'completed' && job.result) {
    // 使用 setTimeout 避免在渲染期间导航
    setTimeout(() => navigate(`/report/${job.job_id}`), 0)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isInterviewMode ? '💼 面试模拟' : '🎯 演讲练习'}
      </h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* 左侧：面试设置 (仅面试模式) */}
        {isInterviewMode && (
          <div className="md:col-span-1">
            <JobSelector
              selectedJobTitle={selectedJobTitle}
              onJobTitleChange={setSelectedJobTitle}
              onKeywordsChange={setKeywords}
            />
          </div>
        )}

        {/* 右侧：录音区域 */}
        <div className={isInterviewMode ? 'md:col-span-2' : 'md:col-span-3'}>
          <div className="bg-white rounded-xl shadow-lg p-6">
            {isAnalyzing ? (
              <div className="py-12">
                <LoadingSpinner size="lg" text="正在分析中，请稍候..." />
                {job?.progress && (
                  <div className="mt-6 space-y-2 max-w-xs mx-auto">
                    <ProgressItem label="语音识别" status={job.progress.asr} />
                    <ProgressItem label="声学分析" status={job.progress.acoustic} />
                    <ProgressItem label="文本分析" status={job.progress.nlp} />
                    <ProgressItem label="综合评分" status={job.progress.scoring} />
                  </div>
                )}
              </div>
            ) : (
              <AudioRecorder onRecordingComplete={handleRecordingComplete} />
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-center">
                {error}
              </div>
            )}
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
    <div className={`flex items-center justify-between ${color}`}>
      <span>{label}</span>
      <span>{icon}</span>
    </div>
  )
}
