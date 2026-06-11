import { create } from 'zustand'
import type { JobResponse, KeywordPreset } from '@/api/client'

interface AnalysisState {
  // 当前任务
  currentJob: JobResponse | null
  setCurrentJob: (job: JobResponse | null) => void

  // 关键词预设
  presets: KeywordPreset[]
  setPresets: (presets: KeywordPreset[]) => void

  // 选择的岗位
  selectedJobTitle: string | null
  setSelectedJobTitle: (title: string | null) => void

  // 自定义关键词
  customKeywords: string[]
  setCustomKeywords: (keywords: string[]) => void

  // 重置状态
  reset: () => void
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  currentJob: null,
  setCurrentJob: (job) => set({ currentJob: job }),

  presets: [],
  setPresets: (presets) => set({ presets }),

  selectedJobTitle: null,
  setSelectedJobTitle: (title) => set({ selectedJobTitle: title }),

  customKeywords: [],
  setCustomKeywords: (keywords) => set({ customKeywords: keywords }),

  reset: () =>
    set({
      currentJob: null,
      selectedJobTitle: null,
      customKeywords: [],
    }),
}))
