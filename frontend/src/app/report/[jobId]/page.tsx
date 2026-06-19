'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/common/Layout'
import { getJobStatus } from '@/lib/api'
import type { AnalysisResult } from '@/lib/api'
import ReactECharts from 'echarts-for-react'

const getColor = (s: number) => s >= 80 ? '#22C55E' : s >= 60 ? '#F59E0B' : '#EF4444'
const getColorClass = (s: number) => s >= 80 ? 'text-emerald-400' : s >= 60 ? 'text-amber-400' : 'text-red-400'
const getBgClass = (s: number) => s >= 80 ? 'bg-emerald-500/10' : s >= 60 ? 'bg-amber-500/10' : 'bg-red-500/10'

export default function ReportPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [r, setR] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [poll, setPoll] = useState(0)

  const load = useCallback(async () => {
    try {
      const d = await getJobStatus(jobId)
      if (d.status === 'completed' && d.result) { setR(d.result); setLoading(false) }
      else if (d.status === 'failed') { setErr(d.error || '分析失败'); setLoading(false) }
      else if (poll < 60) setPoll(p => p + 1)
      else { setErr('分析超时'); setLoading(false) }
    } catch (e) { setErr(e instanceof Error ? e.message : '加载失败'); setLoading(false) }
  }, [jobId, poll])

  useEffect(() => { load() }, [load])
  useEffect(() => { if (loading && poll > 0) { const t = setTimeout(load, 1000); return () => clearTimeout(t) } }, [poll, loading, load])

  if (loading) return (
    <Layout>
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
          <p className="text-sm text-zinc-400">AI 分析中，请稍候...</p>
        </div>
      </div>
    </Layout>
  )

  if (err || !r) return (
    <Layout>
      <div className="flex min-h-[80vh] items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
            <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <p className="mb-6 font-semibold text-white">{err}</p>
          <div className="flex justify-center gap-3">
            <Link href="/" className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm text-zinc-300 hover:bg-zinc-900 transition-colors">返回首页</Link>
            <button onClick={() => { setErr(null); setLoading(true); setPoll(0) }} className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 transition-colors">重试</button>
          </div>
        </div>
      </div>
    </Layout>
  )

  const pd = r.acoustic.pitch_contour.filter((v: number) => v > 0).map((v: number, i: number) => [i, Math.round(v)])
  const ed = r.acoustic.energy_contour.map((v: number, i: number) => [i, Math.round(v * 1000) / 1000])

  const lineOpt = (color: string, data: any) => ({
    grid: { top: 10, right: 10, bottom: 20, left: 42 },
    xAxis: { type: 'value' as const, axisLabel: { fontSize: 9, color: '#52525B' }, axisLine: { lineStyle: { color: '#27272A' } } },
    yAxis: { type: 'value' as const, axisLabel: { fontSize: 9, color: '#52525B' }, splitLine: { lineStyle: { color: '#18181B' } } },
    tooltip: { trigger: 'axis' as const, backgroundColor: '#18181B', borderColor: '#3F3F46', textStyle: { color: '#fff', fontSize: 10 } },
    series: [{ type: 'line' as const, data, showSymbol: false, smooth: true, lineStyle: { color, width: 2 }, areaStyle: { color: { type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: color + '20' }, { offset: 1, color: color + '00' }] } } }],
  })

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Title */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800/50">
            <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">分析报告</h1>
            <p className="text-sm text-zinc-400">AI 多维度语音分析结果</p>
          </div>
        </div>

        {/* Score cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-8 text-center">
            <p className="mb-4 text-sm text-zinc-400">综合评分</p>
            <svg className="mx-auto h-44 w-44" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="60" cy="60" r="52" fill="none" stroke="#27272A" strokeWidth="6" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#sg)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(r.overall_score / 100) * 327} 327`} />
              <defs><linearGradient id="sg"><stop offset="0%" stopColor="#10B981" /><stop offset="100%" stopColor="#059669" /></linearGradient></defs>
            </svg>
            <div className="text-5xl font-bold text-white">{Math.round(r.overall_score)}</div>
            <div className="text-sm text-zinc-500">/ 100</div>
          </div>
          <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-8 text-center">
            <p className="mb-4 text-sm text-zinc-400">多维度评估</p>
            <div className="mx-auto h-48 w-48">
              <ReactECharts option={{
                radar: {
                  indicator: [
                    { name: '语速', max: 100 },
                    { name: '停顿', max: 100 },
                    { name: '语气词', max: 100 },
                    { name: '音调', max: 100 },
                    { name: '能量', max: 100 },
                    ...(r.content_score !== null ? [{ name: '内容', max: 100 }] : []),
                  ],
                  radius: '60%',
                  splitArea: { areaStyle: { color: ['rgba(255,255,255,0.01)', 'rgba(255,255,255,0.03)'] } },
                  axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
                  splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
                  axisName: { fontSize: 9, color: 'rgba(255,255,255,0.3)' },
                },
                series: [{ type: 'radar' as const, data: [{ value: [r.speed_score, r.pause_score, r.filler_score, r.pitch_score, r.energy_score, ...(r.content_score !== null ? [r.content_score] : [])], areaStyle: { opacity: .15, color: getColor(r.confidence_score) }, lineStyle: { color: getColor(r.confidence_score), width: 2 }, itemStyle: { color: getColor(r.confidence_score) } }] }],
              }} style={{ height: '100%', width: '100%' }} />
            </div>
          </div>
        </div>

        {/* Acoustic metrics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            { t: '语速分析', v: Math.round(r.acoustic.speech_rate_wpm), u: '字/分钟', label: r.acoustic.speech_rate_wpm < 180 ? '偏慢' : r.acoustic.speech_rate_wpm <= 280 ? '理想' : '偏快', score: r.speed_score },
            { t: '停顿分析', v: r.acoustic.pauses.length, u: '次停顿', label: `${Math.round(r.pause_score)} 分`, score: r.pause_score },
            { t: '语气词', v: r.nlp.filler_words.reduce((s: number, w: any) => s + w.count, 0), u: '个语气词', label: `${Math.round(r.filler_score)} 分`, score: r.filler_score },
          ].map(it => (
            <div key={it.t} className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6 text-center">
              <p className="mb-4 text-sm font-semibold text-white">{it.t}</p>
              <div className="text-3xl font-bold text-white">{it.v}</div>
              <div className="mt-1 text-xs text-zinc-500">{it.u}</div>
              <div className="mt-3">
                <span className={`inline-block rounded-lg px-3 py-1 text-xs font-medium ${getBgClass(it.score)} ${getColorClass(it.score)}`}>{it.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">音调起伏</p>
              <span className={`text-xs font-medium ${getColorClass(r.pitch_score)}`}>{Math.round(r.pitch_score)} 分</span>
            </div>
            <ReactECharts option={lineOpt('#10B981', pd)} style={{ height: 180 }} />
          </div>
          <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">能量变化</p>
              <span className={`text-xs font-medium ${getColorClass(r.energy_score)}`}>{Math.round(r.energy_score)} 分</span>
            </div>
            <ReactECharts option={lineOpt('#059669', ed)} style={{ height: 180 }} />
          </div>
        </div>

        {/* Interview section */}
        {r.structure_score !== null && (
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-white">回答结构 (STAR)</p>
                <span className={`text-xs font-medium ${getColorClass(r.structure_score!)}`}>{Math.round(r.structure_score!)} 分</span>
              </div>
              <div className="space-y-2">
                {r.nlp.structure && ['has_situation', 'has_task', 'has_action', 'has_result'].map((k, i) => {
                  const labels = ['情境', '任务', '行动', '结果']
                  const ok = (r.nlp.structure as any)[k]
                  return (
                    <div key={k} className={`flex items-center justify-between rounded-xl p-3 ${ok ? 'bg-emerald-500/10' : 'bg-zinc-800/50'}`}>
                      <span className={`text-sm ${ok ? 'text-emerald-400' : 'text-zinc-500'}`}>{labels[i]}</span>
                      <span className={ok ? 'text-emerald-400' : 'text-zinc-600'}>{ok ? '✓' : '✗'}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-white">关键词命中</p>
                <span className={`text-xs font-medium ${getColorClass(r.keyword_score || 0)}`}>{Math.round(r.keyword_score || 0)} 分</span>
              </div>
              <div className="mb-4 text-3xl font-bold text-white">{r.nlp.keyword_hits.length}/{r.nlp.keyword_hits.length + r.nlp.keyword_misses.length}</div>
              <div className="mb-4 text-xs text-zinc-500">命中 / 总计</div>
              {r.nlp.keyword_hits.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">{r.nlp.keyword_hits.map((k: string, i: number) => <span key={i} className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-400">{k}</span>)}</div>
              )}
              {r.nlp.keyword_misses.length > 0 && (
                <div className="flex flex-wrap gap-1.5">{r.nlp.keyword_misses.map((k: string, i: number) => <span key={i} className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-500">{k}</span>)}</div>
              )}
            </div>
          </div>
        )}

        {/* Content quality (LLM) */}
        {r.content_score !== null && (
          <div className="mb-6 rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-white">内容质量评估</p>
                <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-500">AI 评估</span>
              </div>
              <span className={`text-xs font-medium ${getColorClass(r.content_score)}`}>{Math.round(r.content_score)} 分</span>
            </div>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div className="h-full rounded-full transition-all" style={{ width: `${r.content_score}%`, background: `linear-gradient(90deg, ${getColor(r.content_score)}80, ${getColor(r.content_score)})` }} />
            </div>
            {r.llm_evaluation && (
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: '结构', score: r.llm_evaluation.structure_score },
                  { label: '关键词', score: r.llm_evaluation.keyword_score },
                  { label: '表达自信', score: r.llm_evaluation.confidence_score },
                ].map(item => (
                  <div key={item.label} className="rounded-xl bg-zinc-800/50 p-3 text-center">
                    <div className="text-xs text-zinc-500">{item.label}</div>
                    <div className={`text-lg font-bold ${getColorClass(item.score)}`}>{Math.round(item.score)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Transcript */}
        <div className="mb-6 rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
          <p className="mb-3 text-sm font-semibold text-white">转写文本</p>
          <div className="rounded-xl bg-zinc-800/50 p-4 text-sm leading-relaxed text-zinc-300">{r.transcript}</div>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              { l: '总字数', v: r.nlp.total_chars, u: '字' },
              { l: '语速', v: Math.round(r.acoustic.speech_rate_wpm), u: '字/分' },
              { l: '时长', v: Math.round(r.acoustic.duration_s), u: '秒' },
            ].map(s => (
              <div key={s.l} className="flex items-center gap-2 rounded-lg bg-zinc-800/50 px-3 py-2">
                <span className="text-xs text-zinc-500">{s.l}</span>
                <span className="text-sm font-semibold text-white">{s.v}</span>
                <span className="text-xs text-zinc-600">{s.u}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions */}
        {r.suggestions.length > 0 && (
          <div className="mb-6 rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
            <p className="mb-4 text-sm font-semibold text-white">改进建议</p>
            <div className="space-y-3">
              {r.suggestions.map((s: string, i: number) => (
                <div key={i} className="flex gap-3 rounded-xl bg-zinc-800/50 p-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-700/50 text-xs font-bold text-zinc-400">{i + 1}</span>
                  <span className="text-sm text-zinc-300">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Link href="/" className="rounded-xl border border-zinc-700 px-8 py-3 text-sm text-zinc-300 hover:bg-zinc-900 transition-colors">返回首页</Link>
          <Link href="/record/speech" className="rounded-xl bg-white px-8 py-3 text-sm font-semibold text-black hover:bg-zinc-200 transition-colors">重新录制</Link>
        </div>
      </div>
    </Layout>
  )
}
