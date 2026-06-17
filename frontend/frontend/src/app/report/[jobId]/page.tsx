'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/common/Layout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { getJobStatus } from '@/lib/api'
import type { AnalysisResult } from '@/lib/api'
import ReactECharts from 'echarts-for-react'

function scoreLevel(s: number) {
  if (s >= 90) return { label: '优秀', color: 'text-[#10B981]', bg: 'score-excellent' }
  if (s >= 75) return { label: '良好', color: 'text-[#2563EB]', bg: 'score-good' }
  if (s >= 60) return { label: '一般', color: 'text-[#F59E0B]', bg: 'score-average' }
  return { label: '需改进', color: 'text-[#EF4444]', bg: 'score-poor' }
}

function getScoreColor(s: number) {
  return s >= 80 ? '#10B981' : s >= 60 ? '#F59E0B' : '#EF4444'
}

function getScoreTextColor(s: number) {
  return s >= 80 ? 'text-[#10B981]' : s >= 60 ? 'text-[#F59E0B]' : 'text-[#EF4444]'
}

export default function ReportPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [poll, setPoll] = useState(0)

  const fetchResult = useCallback(async () => {
    try {
      const d = await getJobStatus(jobId)
      if (d.status === 'completed' && d.result) {
        setResult(d.result)
        setLoading(false)
      } else if (d.status === 'failed') {
        setError(d.error || '分析失败')
        setLoading(false)
      } else if (poll < 60) {
        setPoll(p => p + 1)
      } else {
        setError('分析超时')
        setLoading(false)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
      setLoading(false)
    }
  }, [jobId, poll])

  useEffect(() => { fetchResult() }, [fetchResult])
  useEffect(() => {
    if (loading && poll > 0) {
      const t = setTimeout(fetchResult, 1000)
      return () => clearTimeout(t)
    }
  }, [poll, loading, fetchResult])

  if (loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">AI 分析中</h2>
          <p className="text-sm text-[#475569] mb-5">正在进行语音识别、声学分析和 NLP 处理...</p>
          <div className="max-w-xs mx-auto bg-[#E2E8F0] rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full transition-all"
              style={{ width: `${Math.min((poll / 60) * 100, 95)}%` }}
            />
          </div>
          <p className="text-xs text-[#94A3B8] mt-2">{poll}/60</p>
        </div>
      </Layout>
    )
  }

  if (error || !result) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <div className="card p-6 max-w-sm mx-auto">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#EF4444]/10 flex items-center justify-center">
              <svg className="w-6 h-6 text-[#EF4444]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-[#0F172A] mb-2">{error}</p>
            <div className="flex justify-center gap-3 mt-5">
              <Link href="/" className="btn-secondary px-5 py-2 text-sm">
                返回首页
              </Link>
              <button
                onClick={() => { setError(null); setLoading(true); setPoll(0) }}
                className="btn-primary px-5 py-2 text-sm"
              >
                重试
              </button>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  const sl = scoreLevel(result.overall_score)

  const radarOpt = {
    radar: {
      indicator: ['语速', '停顿', '语气词', '音调', '能量'].map(n => ({ name: n, max: 100 })),
      radius: '60%',
      splitArea: { areaStyle: { color: ['#F8FAFC', '#F1F5F9'] } },
      axisName: { fontSize: 10, color: '#475569' },
    },
    series: [{
      type: 'radar' as const,
      data: [{
        value: [result.speed_score, result.pause_score, result.filler_score, result.pitch_score, result.energy_score],
        areaStyle: { opacity: 0.2, color: getScoreColor(result.confidence_score) },
        lineStyle: { color: getScoreColor(result.confidence_score), width: 2 },
        itemStyle: { color: getScoreColor(result.confidence_score) },
      }],
      animationDuration: 600,
    }],
  }

  const pitchData = result.acoustic.pitch_contour.filter(v => v > 0).map((v, i) => [i, Math.round(v)])
  const pitchOpt = {
    grid: { top: 8, right: 8, bottom: 20, left: 40 },
    xAxis: { type: 'value' as const, axisLabel: { fontSize: 9 }, axisLine: { lineStyle: { color: '#E2E8F0' } } },
    yAxis: { type: 'value' as const, axisLabel: { fontSize: 9 }, min: 'dataMin' as const, max: 'dataMax' as const, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    tooltip: { trigger: 'axis' as const },
    series: [{
      type: 'line' as const,
      data: pitchData,
      showSymbol: false,
      lineStyle: { color: '#2563EB', width: 1.5 },
      areaStyle: { color: 'rgba(37, 99, 235, 0.06)' },
      smooth: true,
    }],
  }

  const energyData = result.acoustic.energy_contour.map((v, i) => [i, Math.round(v * 1000) / 1000])
  const energyOpt = {
    grid: { top: 8, right: 8, bottom: 20, left: 40 },
    xAxis: { type: 'value' as const, axisLabel: { fontSize: 9 }, axisLine: { lineStyle: { color: '#E2E8F0' } } },
    yAxis: { type: 'value' as const, axisLabel: { fontSize: 9 }, min: 'dataMin' as const, max: 'dataMax' as const, splitLine: { lineStyle: { color: '#F1F5F9' } } },
    tooltip: { trigger: 'axis' as const },
    series: [{
      type: 'line' as const,
      data: energyData,
      showSymbol: false,
      smooth: true,
      lineStyle: { color: '#10B981', width: 1.5 },
      areaStyle: {
        color: {
          type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(16, 185, 129, 0.2)' },
            { offset: 1, color: 'rgba(16, 185, 129, 0.02)' },
          ],
        },
      },
    }],
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* 页面标题 */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB]/10 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#0F172A]">分析报告</h1>
            <p className="text-sm text-[#475569]">AI 多维度语音分析结果</p>
          </div>
        </div>

        {/* 综合评分 + 自信度 */}
        <div className="grid sm:grid-cols-2 gap-5 mb-6">
          <div className="card p-6 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#2563EB]/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <h2 className="text-sm text-[#475569] mb-3">综合评分</h2>
              <svg className="w-40 h-40 mx-auto circle-progress" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#E2E8F0" strokeWidth="6" />
                <circle
                  cx="60" cy="60" r="52"
                  fill="none"
                  stroke="url(#score-gradient)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${(result.overall_score / 100) * 327} 327`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="score-gradient">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-[#0F172A] tabular-nums">{Math.round(result.overall_score)}</span>
                <span className="text-xs text-[#94A3B8]">/ 100</span>
              </div>
              <div className={`inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full ${sl.bg} text-xs font-medium ${sl.color}`}>
                {sl.label}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-sm text-[#475569] mb-3 text-center">自信度评估</h2>
            <div className="w-48 h-48 mx-auto">
              <ReactECharts option={radarOpt} style={{ height: '100%', width: '100%' }} />
            </div>
            <div className="text-center mt-2">
              <div className={`text-2xl font-bold tabular-nums ${getScoreTextColor(result.confidence_score)}`}>
                {Math.round(result.confidence_score)}
              </div>
              <div className="text-xs text-[#475569]">自信度评分</div>
            </div>
          </div>
        </div>

        {/* 声学分析卡片 */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
          <div className="card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#2563EB]/10 flex items-center justify-center text-[#2563EB]">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">语速分析</h3>
            </div>
            <div className="text-center">
              <div className="relative w-28 h-28 mx-auto">
                <svg viewBox="0 0 120 120" className="w-full h-full">
                  <circle cx="60" cy="60" r="48" fill="none" stroke="#E2E8F0" strokeWidth="8" strokeDasharray="151 302" transform="rotate(180 60 60)" />
                  <circle
                    cx="60" cy="60" r="48"
                    fill="none"
                    stroke={getScoreColor(result.speed_score)}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(result.speed_score / 100) * 151} 302`}
                    transform="rotate(180 60 60)"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold tabular-nums" style={{ color: getScoreColor(result.speed_score) }}>
                    {Math.round(result.acoustic.speech_rate_wpm)}
                  </span>
                  <span className="text-[10px] text-[#94A3B8]">字/分</span>
                </div>
              </div>
              <div
                className="mt-2 text-xs font-medium px-2.5 py-0.5 rounded-full inline-block"
                style={{
                  backgroundColor: `${getScoreColor(result.speed_score)}15`,
                  color: getScoreColor(result.speed_score),
                }}
              >
                {result.acoustic.speech_rate_wpm < 180 ? '偏慢' : result.acoustic.speech_rate_wpm <= 280 ? '理想' : '偏快'}
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center text-[#7C3AED]">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">停顿分析</h3>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-[#475569]">{result.acoustic.pauses.length} 次停顿</span>
              <span className={`text-xs font-medium ${getScoreTextColor(result.pause_score)}`}>
                {Math.round(result.pause_score)} 分
              </span>
            </div>
            <div className="relative h-6 bg-[#F1F5F9] rounded overflow-hidden mb-3">
              {result.acoustic.pauses.map((p, i) => (
                <div
                  key={i}
                  className={`absolute top-0 h-full opacity-60 ${p.is_natural ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'}`}
                  style={{
                    left: `${(p.start_s / result.acoustic.duration_s) * 100}%`,
                    width: `${Math.max(((p.end_s - p.start_s) / result.acoustic.duration_s) * 100, 0.5)}%`,
                  }}
                />
              ))}
            </div>
            <div className="space-y-1.5 max-h-24 overflow-y-auto">
              {result.acoustic.pauses.slice(0, 4).map((p, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-1.5 bg-[#F8FAFC] rounded">
                  <span className="text-[#475569]">{p.start_s.toFixed(1)}s - {p.end_s.toFixed(1)}s</span>
                  <span className={`font-medium ${p.is_natural ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
                    {p.duration_s.toFixed(2)}s
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B]">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">语气词</h3>
            </div>
            {result.nlp.filler_words.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-2xl mb-1">✓</div>
                <p className="text-xs text-[#475569]">未检测到语气词</p>
                <p className={`text-xs font-medium mt-1 ${getScoreTextColor(result.filler_score)}`}>
                  {Math.round(result.filler_score)} 分
                </p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs text-[#475569]">
                    共 {result.nlp.filler_words.reduce((s, w) => s + w.count, 0)} 个
                  </span>
                  <span className={`text-xs font-medium ${getScoreTextColor(result.filler_score)}`}>
                    {Math.round(result.filler_score)} 分
                  </span>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {[...result.nlp.filler_words].sort((a, b) => b.count - a.count).map((w, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-xs text-[#0F172A] w-12 text-right">&quot;{w.word}&quot;</span>
                      <div className="flex-1 bg-[#F1F5F9] rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            w.count <= 2 ? 'bg-[#10B981]' : w.count <= 5 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                          }`}
                          style={{ width: `${(w.count / (result.nlp.filler_words[0]?.count || 1)) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#475569] w-6">{w.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 图表 */}
        <div className="grid sm:grid-cols-2 gap-5 mb-6">
          <div className="card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#2563EB]/10 flex items-center justify-center text-[#2563EB]">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">音调起伏</h3>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-[#475569]">
                平均: {pitchData.length ? Math.round(pitchData.reduce((a, b) => a + b[1], 0) / pitchData.length) : 0} Hz
              </span>
              <span className={`text-xs font-medium ${getScoreTextColor(result.pitch_score)}`}>
                {Math.round(result.pitch_score)} 分
              </span>
            </div>
            <ReactECharts option={pitchOpt} style={{ height: 180 }} />
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#10B981]/10 flex items-center justify-center text-[#10B981]">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">能量变化</h3>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-[#475569]">
                稳定性: {result.energy_score >= 80 ? '优秀' : result.energy_score >= 60 ? '良好' : '需提升'}
              </span>
              <span className={`text-xs font-medium ${getScoreTextColor(result.energy_score)}`}>
                {Math.round(result.energy_score)} 分
              </span>
            </div>
            <ReactECharts option={energyOpt} style={{ height: 180 }} />
          </div>
        </div>

        {/* 面试专属分析 */}
        {result.structure_score !== null && (
          <div className="grid sm:grid-cols-2 gap-5 mb-6">
            <div className="card p-5">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-7 h-7 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center text-[#7C3AED]">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-[#0F172A]">回答结构</h3>
              </div>
              {result.nlp.structure && (
                <>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-[#475569]">STAR 法则</span>
                    <span className={`text-xs font-medium ${getScoreTextColor(result.structure_score!)}`}>
                      {Math.round(result.structure_score!)} 分
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: '情境', key: 'has_situation' },
                      { label: '任务', key: 'has_task' },
                      { label: '行动', key: 'has_action' },
                      { label: '结果', key: 'has_result' },
                    ].map(item => (
                      <div
                        key={item.key}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg text-xs ${
                          (result.nlp.structure as any)[item.key] ? 'bg-[#10B981]/5' : 'bg-[#F8FAFC]'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] ${
                          (result.nlp.structure as any)[item.key] ? 'bg-[#10B981] text-white' : 'bg-[#E2E8F0] text-[#94A3B8]'
                        }`}>
                          {(result.nlp.structure as any)[item.key] ? '✓' : '·'}
                        </span>
                        <span className={`flex-1 ${
                          (result.nlp.structure as any)[item.key] ? 'text-[#10B981] font-medium' : 'text-[#475569]'
                        }`}>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs text-[#475569] text-center">
                    段落数: {result.nlp.structure.paragraph_count}
                  </div>
                </>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-7 h-7 rounded-lg bg-[#2563EB]/10 flex items-center justify-center text-[#2563EB]">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25c0-.621.504-1.125 1.125-1.125h11.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125H6.375c-.621 0-1.125-.504-1.125-1.125V8.25z" />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-[#0F172A]">关键词命中</h3>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-[#475569]">
                  命中 {result.nlp.keyword_hits.length}/{result.nlp.keyword_hits.length + result.nlp.keyword_misses.length}
                </span>
                <span className={`text-xs font-medium ${getScoreTextColor(result.keyword_score || 0)}`}>
                  {Math.round(result.keyword_score || 0)} 分
                </span>
              </div>
              {result.nlp.keyword_hits.length > 0 && (
                <div className="mb-3">
                  <h4 className="text-xs font-medium text-[#10B981] mb-1.5">命中</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {result.nlp.keyword_hits.map((k, i) => (
                      <span key={i} className="px-2 py-0.5 bg-[#10B981]/10 text-[#10B981] rounded text-xs">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {result.nlp.keyword_misses.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-[#475569] mb-1.5">未命中</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {result.nlp.keyword_misses.map((k, i) => (
                      <span key={i} className="px-2 py-0.5 bg-[#F1F5F9] text-[#475569] rounded text-xs">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 转写文本 */}
        <div className="card p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <h3 className="text-sm font-semibold text-[#0F172A]">转写文本</h3>
          </div>
          <div className="bg-[#F8FAFC] rounded-lg p-4 text-sm text-[#0F172A] leading-relaxed">
            {result.transcript}
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {[
              { label: '总字数', value: result.nlp.total_chars, unit: '字' },
              { label: '语速', value: Math.round(result.acoustic.speech_rate_wpm), unit: '字/分' },
              { label: '时长', value: Math.round(result.acoustic.duration_s), unit: '秒' },
            ].map(stat => (
              <div key={stat.label} className="flex items-center gap-1.5 bg-[#F1F5F9] rounded-lg px-2.5 py-1.5">
                <span className="text-[10px] text-[#475569]">{stat.label}</span>
                <span className="text-xs font-bold text-[#0F172A] tabular-nums">{stat.value}</span>
                <span className="text-[10px] text-[#94A3B8]">{stat.unit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 改进建议 */}
        {result.suggestions.length > 0 && (
          <div className="card p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-4 h-4 text-[#F59E0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
              </svg>
              <h3 className="text-sm font-semibold text-[#0F172A]">改进建议</h3>
            </div>
            <ul className="space-y-2.5">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 p-3 bg-[#2563EB]/5 rounded-lg">
                  <span className="w-5 h-5 rounded bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-[#0F172A] leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/" className="btn-secondary px-6 py-2.5 text-sm inline-flex items-center justify-center gap-2">
            返回首页
          </Link>
          <Link href="/record/speech" className="btn-primary px-6 py-2.5 text-sm inline-flex items-center justify-center gap-2">
            重新录制
          </Link>
        </div>
      </div>
    </Layout>
  )
}
