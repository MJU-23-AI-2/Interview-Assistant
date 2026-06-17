'use client'
import { create } from 'zustand'
import { submitAnalysis, getJobStatus } from '@/lib/api'
import type { JobResponse } from '@/lib/api'

interface State {
  job: JobResponse | null; isAnalyzing: boolean; error: string | null
  submit: (audio: Blob, mode: 'speech' | 'interview', jobTitle?: string, keywords?: string[]) => Promise<void>
  reset: () => void
}

let pollTimer: number | null = null

export const useAnalysisStore = create<State>((set) => ({
  job: null, isAnalyzing: false, error: null,

  async submit(audio, mode, jobTitle, keywords) {
    try {
      set({ isAnalyzing: true, error: null, job: null })
      const res = await submitAnalysis(audio, mode, jobTitle, keywords)
      set({ job: res })
      if (pollTimer) clearInterval(pollTimer)
      pollTimer = window.setInterval(async () => {
        try {
          const j = await getJobStatus(res.job_id)
          set({ job: j })
          if (j.status === 'completed' || j.status === 'failed') {
            if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
            set({ isAnalyzing: false, error: j.status === 'failed' ? j.error || '分析失败' : null })
          }
        } catch {}
      }, 1000)
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '提交失败', isAnalyzing: false })
    }
  },

  reset() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
    set({ job: null, isAnalyzing: false, error: null })
  },
}))
