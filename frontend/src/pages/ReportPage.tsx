import { useParams, Link } from 'react-router-dom'
import { useEffect, useState, useCallback } from 'react'
import { getJobStatus } from '@/api/client'
import type { AnalysisResult } from '@/api/client'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import SpeedGauge from '@/components/Report/SpeedGauge'
import PitchChart from '@/components/Report/PitchChart'
import EnergyChart from '@/components/Report/EnergyChart'
import ConfidenceScore from '@/components/Report/ConfidenceScore'
import FillerWordList from '@/components/Report/FillerWordList'
import PauseTimeline from '@/components/Report/PauseTimeline'
import StructureScore from '@/components/Report/StructureScore'
import KeywordHits from '@/components/Interview/KeywordHits'

export default function ReportPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pollCount, setPollCount] = useState(0)

  const MAX_POLL_COUNT = 60 // 最多轮询 60 次 (60 秒)

  const fetchResult = useCallback(async () => {
    if (!jobId) return

    try {
      const data = await getJobStatus(jobId)

      if (data.status === 'completed' && data.result) {
        setResult(data.result)
        setLoading(false)
      } else if (data.status === 'failed') {
        setError(data.error || '分析失败')
        setLoading(false)
      } else if (pollCount < MAX_POLL_COUNT) {
        // 继续轮询
        setPollCount((prev) => prev + 1)
      } else {
        setError('分析超时，请重试')
        setLoading(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
      setLoading(false)
    }
  }, [jobId, pollCount])

  useEffect(() => {
    fetchResult()
  }, [fetchResult])

  // 轮询
  useEffect(() => {
    if (!loading || pollCount === 0) return

    const timer = setTimeout(() => {
      fetchResult()
    }, 1000)

    return () => clearTimeout(timer)
  }, [pollCount, loading, fetchResult])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <LoadingSpinner size="lg" text={`分析中... (${pollCount}/${MAX_POLL_COUNT})`} />
        <p className="text-center text-gray-400 text-sm mt-4">
          首次分析可能需要 10-30 秒，请耐心等待
        </p>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl">
          <p className="text-lg font-medium">{error || '无法加载报告'}</p>
          <div className="mt-4 space-x-4">
            <Link
              to="/"
              className="inline-block px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              返回首页
            </Link>
            <button
              onClick={() => {
                setError(null)
                setLoading(true)
                setPollCount(0)
              }}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              重试
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">📊 分析报告</h1>

      {/* 顶部：综合分数 */}
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 text-center">
          <h2 className="text-base sm:text-lg font-medium text-gray-700 mb-2">综合评分</h2>
          <div className="text-5xl sm:text-6xl font-bold text-indigo-600 tabular-nums">
            {Math.round(result.overall_score)}
          </div>
          <div className="text-gray-500 mt-1">/ 100</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-medium text-gray-700 mb-4 text-center">自信度</h2>
          <ConfidenceScore
            score={result.confidence_score}
            scores={{
              speed: result.speed_score,
              pause: result.pause_score,
              filler: result.filler_score,
              pitch: result.pitch_score,
              energy: result.energy_score,
            }}
          />
        </div>
      </div>

      {/* 第一行：语速、停顿、语气词 */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h3 className="font-medium text-gray-700 mb-4">🏃 语速分析</h3>
          <SpeedGauge
            wpm={result.acoustic.speech_rate_wpm}
            score={result.speed_score}
          />
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h3 className="font-medium text-gray-700 mb-4">⏸ 停顿分析</h3>
          <PauseTimeline
            pauses={result.acoustic.pauses}
            duration={result.acoustic.duration_s}
            score={result.pause_score}
          />
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 sm:col-span-2 lg:col-span-1">
          <h3 className="font-medium text-gray-700 mb-4">💬 语气词</h3>
          <FillerWordList
            fillerWords={result.nlp.filler_words}
            score={result.filler_score}
          />
        </div>
      </div>

      {/* 第二行：音调、能量 */}
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h3 className="font-medium text-gray-700 mb-4">🎵 音调起伏</h3>
          <PitchChart
            contour={result.acoustic.pitch_contour}
            score={result.pitch_score}
          />
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <h3 className="font-medium text-gray-700 mb-4">🔊 能量变化</h3>
          <EnergyChart
            contour={result.acoustic.energy_contour}
            score={result.energy_score}
          />
        </div>
      </div>

      {/* 第三行：面试专属 */}
      {result.structure_score !== null && (
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
            <h3 className="font-medium text-gray-700 mb-4">📋 回答结构</h3>
            <StructureScore
              structure={result.nlp.structure}
              score={result.structure_score}
            />
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
            <h3 className="font-medium text-gray-700 mb-4">🎯 关键词命中</h3>
            <KeywordHits
              hits={result.nlp.keyword_hits}
              misses={result.nlp.keyword_misses}
              score={result.keyword_score || 0}
            />
          </div>
        </div>
      )}

      {/* 转写文本 */}
      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 sm:mb-8">
        <h3 className="font-medium text-gray-700 mb-4">📝 转写文本</h3>
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4 text-gray-700 leading-relaxed text-sm sm:text-base">
          {result.transcript}
        </div>
        <div className="mt-2 text-xs sm:text-sm text-gray-500">
          总字数: {result.nlp.total_chars} | 语速: {Math.round(result.acoustic.speech_rate_wpm)} 字/分钟 | 时长: {Math.round(result.acoustic.duration_s)}秒
        </div>
      </div>

      {/* 改进建议 */}
      {result.suggestions.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6 sm:mb-8">
          <h3 className="font-medium text-gray-700 mb-4">💡 改进建议</h3>
          <ul className="space-y-3">
            {result.suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="flex items-start space-x-3 p-3 bg-indigo-50 rounded-lg transition-all duration-300 hover:bg-indigo-100"
              >
                <span className="text-indigo-600 font-bold shrink-0">{index + 1}.</span>
                <span className="text-gray-700 text-sm sm:text-base">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
        <Link
          to="/"
          className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-center"
        >
          返回首页
        </Link>
        <Link
          to="/record/speech"
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-center"
        >
          重新录制
        </Link>
      </div>
    </div>
  )
}
