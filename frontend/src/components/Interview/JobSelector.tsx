import { useEffect, useState } from 'react'
import { getKeywordPresets } from '@/api/client'
import type { KeywordPreset } from '@/api/client'

interface JobSelectorProps {
  selectedJobTitle: string | null
  onJobTitleChange: (title: string | null) => void
  onKeywordsChange: (keywords: string[]) => void
}

export default function JobSelector({
  selectedJobTitle,
  onJobTitleChange,
  onKeywordsChange,
}: JobSelectorProps) {
  const [presets, setPresets] = useState<KeywordPreset[]>([])
  const [customKeywords, setCustomKeywords] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 加载预设
  useEffect(() => {
    setLoading(true)
    getKeywordPresets()
      .then(setPresets)
      .catch((err) => {
        console.error('加载岗位预设失败:', err)
        setError('加载岗位列表失败')
      })
      .finally(() => setLoading(false))
  }, [])

  // 处理岗位选择
  const handleJobSelect = (title: string) => {
    onJobTitleChange(title || null)

    // 更新关键词
    if (title) {
      const preset = presets.find((p) => p.job_title === title)
      if (preset) {
        onKeywordsChange(preset.keywords)
        setCustomKeywords(preset.keywords.join(', '))
      }
    } else {
      onKeywordsChange([])
      setCustomKeywords('')
    }
  }

  // 处理自定义关键词
  const handleCustomKeywordsChange = (value: string) => {
    setCustomKeywords(value)
    const keywords = value
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k)
    onKeywordsChange(keywords)
  }

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
      <h3 className="font-medium text-gray-700">🎯 面试岗位设置</h3>

      {/* 岗位选择 */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">选择岗位</label>
        {loading ? (
          <div className="h-10 bg-gray-200 rounded-md animate-pulse" />
        ) : error ? (
          <div className="text-sm text-red-500 bg-red-50 p-2 rounded-md">{error}</div>
        ) : (
          <select
            value={selectedJobTitle || ''}
            onChange={(e) => handleJobSelect(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition-all duration-200"
          >
            <option value="">-- 请选择岗位 --</option>
            {presets.map((preset) => (
              <option key={preset.job_title} value={preset.job_title}>
                {preset.job_title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* 关键词预览/编辑 */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">
          目标关键词
          <span className="text-gray-400 ml-1">(逗号分隔)</span>
        </label>
        <textarea
          value={customKeywords}
          onChange={(e) => handleCustomKeywordsChange(e.target.value)}
          placeholder="输入岗位相关关键词，用逗号分隔..."
          rows={3}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition-all duration-200 resize-none"
        />
      </div>

      {/* 关键词标签展示 */}
      {selectedJobTitle && (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">已选岗位:</span>
          <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
            {selectedJobTitle}
          </span>
        </div>
      )}
    </div>
  )
}
