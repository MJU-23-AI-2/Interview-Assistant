import { useState, useCallback, useRef, useEffect } from 'react'
import { submitAnalysis, getJobStatus } from '@/api/client'
import type { JobResponse } from '@/api/client'

export function useAnalysis() {
  const [job, setJob] = useState<JobResponse | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pollTimerRef = useRef<number | null>(null)

  // 清理定时器
  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current)
      }
    }
  }, [])

  // 提交分析任务
  const submit = useCallback(
    async (
      audioBlob: Blob,
      mode: 'speech' | 'interview',
      jobTitle?: string,
      targetKeywords?: string[]
    ) => {
      try {
        setIsAnalyzing(true)
        setError(null)
        setJob(null)

        const response = await submitAnalysis(audioBlob, mode, jobTitle, targetKeywords)
        setJob(response)

        // 开始轮询任务状态
        startPolling(response.job_id)

        return response
      } catch (err) {
        const message = err instanceof Error ? err.message : '提交分析失败'
        setError(message)
        setIsAnalyzing(false)
        throw err
      }
    },
    []
  )

  // 轮询任务状态
  const startPolling = useCallback((jobId: string) => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current)
    }

    pollTimerRef.current = window.setInterval(async () => {
      try {
        const response = await getJobStatus(jobId)
        setJob(response)

        if (response.status === 'completed' || response.status === 'failed') {
          // 任务完成或失败，停止轮询
          if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current)
            pollTimerRef.current = null
          }
          setIsAnalyzing(false)

          if (response.status === 'failed') {
            setError(response.error || '分析失败')
          }
        }
      } catch (err) {
        console.error('轮询任务状态失败:', err)
      }
    }, 1000) // 每秒轮询一次
  }, [])

  // 重置状态
  const reset = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current)
      pollTimerRef.current = null
    }
    setJob(null)
    setIsAnalyzing(false)
    setError(null)
  }, [])

  return {
    job,
    isAnalyzing,
    error,
    submit,
    reset,
  }
}
