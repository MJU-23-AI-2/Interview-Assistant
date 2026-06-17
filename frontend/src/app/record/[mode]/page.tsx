'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Layout from '@/components/common/Layout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useRealtimeStore } from '@/stores/realtime'
import { useAnalysisStore } from '@/stores/analysis'
import { formatTime } from '@/lib/format'
import { getKeywordPresets } from '@/lib/api'
import type { KeywordPreset } from '@/lib/api'

export default function RecordingPage() {
  const p = useParams()
  const router = useRouter()
  const mode = p.mode as string
  const isInterview = mode === 'interview'
  const [method, setMethod] = useState<'realtime' | 'file'>('realtime')
  const [job, setJob] = useState<string | null>(null)
  const [kws, setKws] = useState<string[]>([])
  const [presets, setPresets] = useState<KeywordPreset[]>([])

  const rt = useRealtimeStore()
  const fa = useAnalysisStore()

  useEffect(() => { getKeywordPresets().then(setPresets).catch(() => {}) }, [])

  useEffect(() => {
    if (method === 'realtime') rt.connect(isInterview ? 'interview' : 'speech', job || undefined, kws.length ? kws : undefined)
    return () => { if (method === 'realtime') rt.disconnect() }
  }, [method, isInterview])

  const start = useCallback(async () => {
    // 如果未连接，先建立连接
    if (!rt.isConnected) {
      rt.connect(isInterview ? 'interview' : 'speech', job || undefined, kws.length ? kws : undefined)
      // 等待连接成功或超时(5s)
      const ok = await new Promise<boolean>(r => {
        const unsub = useRealtimeStore.subscribe((s) => {
          if (s.isConnected) { unsub(); r(true) }
          if (s.error) { unsub(); r(false) }
        })
        setTimeout(() => { unsub(); r(false) }, 5000)
      })
      if (!ok) return // 连接失败或超时，error 已由 store 设置
    }
    await rt.startRecording()
  }, [rt, isInterview, job, kws])

  const selJob = (t: string) => {
    setJob(t || null)
    if (t) { const match = presets.find(x => x.job_title === t); if (match) setKws(match.keywords) }
    else setKws([])
  }

  const nav = useRef(false)
  useEffect(() => {
    if (fa.job?.status === 'completed' && fa.job.result && !nav.current) { nav.current = true; router.push(`/report/${fa.job.job_id}`) }
  }, [fa.job, router])

  const fRef = useRef<HTMLInputElement>(null)
  const upload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return
    await fa.submit(f, isInterview ? 'interview' : 'speech', job || undefined, kws.length ? kws : undefined)
  }, [fa, isInterview, job, kws])

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{isInterview ? '面试模拟' : '演讲练习'}</h1>
            <p className="mt-1 text-sm text-zinc-400">{isInterview ? '选择岗位，开始模拟面试' : '自然表达，获取实时反馈'}</p>
          </div>
          <div className="flex rounded-lg bg-zinc-900 p-1 border border-zinc-800">
            <button
              onClick={() => setMethod('realtime')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${method === 'realtime' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
            >实时分析</button>
            <button
              onClick={() => setMethod('file')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${method === 'file' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
            >文件上传</button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Interview settings */}
          {isInterview && (
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-5">
                <h3 className="mb-4 text-sm font-semibold text-white">面试岗位设置</h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-zinc-400">选择岗位</label>
                    <select value={job || ''} onChange={e => selJob(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none">
                      <option value="">-- 请选择岗位 --</option>
                      {presets.map(pr => <option key={pr.job_title} value={pr.job_title}>{pr.job_title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-zinc-400">目标关键词</label>
                    <textarea
                      value={kws.join(', ')}
                      onChange={e => setKws(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      rows={3} placeholder="输入关键词，用逗号分隔"
                      className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recording control */}
          <div className={`order-1 ${isInterview ? 'lg:order-2' : ''}`}>
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
              {method === 'realtime' ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${rt.isConnected ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
                    <span className="text-xs text-zinc-500">{rt.isConnected ? '已连接' : '等待连接...'}</span>
                  </div>
                  <div className="text-center">
                    <div className="text-5xl font-mono font-bold tracking-tight text-white tabular-nums sm:text-6xl">
                      {formatTime(rt.duration)}
                    </div>
                  </div>
                  <button
                    onClick={rt.isRecording ? rt.stopRecording : start}
                    disabled={!rt.isRecording && !rt.isConnected}
                    className={`flex h-24 w-24 items-center justify-center rounded-full transition-all disabled:cursor-not-allowed disabled:opacity-30 ${
                      rt.isRecording
                        ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/20'
                        : 'bg-white hover:bg-zinc-200'
                    }`}
                    aria-label={rt.isRecording ? '停止录音' : '开始录音'}
                  >
                    {rt.isRecording ? (
                      <span className="h-8 w-8 rounded-sm bg-white" />
                    ) : (
                      <svg className="h-10 w-10 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                      </svg>
                    )}
                  </button>
                  <span className="text-sm text-zinc-500">
                    {rt.isRecording ? '录音中...' : rt.isConnected ? '点击开始录音' : '等待连接...'}
                  </span>
                  {rt.error && (
                    <div className="w-full rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">{rt.error}</div>
                  )}
                </div>
              ) : fa.isAnalyzing ? (
                <div className="flex flex-col items-center py-12"><LoadingSpinner size="lg" text="正在分析中..."/></div>
              ) : (
                <div className="flex flex-col items-center py-12">
                  <input ref={fRef} type="file" accept="audio/*" className="hidden" onChange={upload} />
                  <button onClick={() => fRef.current?.click()} className="flex h-24 w-24 items-center justify-center rounded-full bg-white transition-colors hover:bg-zinc-200" aria-label="上传音频文件">
                    <svg className="h-10 w-10 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                  </button>
                  <p className="mt-4 text-sm text-zinc-400">点击上传音频文件</p>
                  <p className="mt-1 text-xs text-zinc-600">支持 WebM / WAV / OGG</p>
                </div>
              )}
              {fa.error && (
                <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">{fa.error}</div>
              )}
            </div>
          </div>

          {/* Live analysis panel */}
          <div className={`order-2 ${isInterview ? 'lg:order-3' : 'lg:col-span-2'}`}>
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-5">
              <h3 className="mb-4 text-sm font-semibold text-white">实时分析</h3>
              <LivePanel />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

function LivePanel() {
  const { latestUpdate, isRecording } = useRealtimeStore()
  if (!latestUpdate?.scores) return (
    <div className="py-16 text-center text-sm text-zinc-500">
      {isRecording ? '正在录音，等待分析...' : '开始录音后显示实时分析'}
    </div>
  )
  const { scores, segment_text, full_text, acoustic, nlp, suggestions } = latestUpdate
  const sc = (v: number) => v >= 80 ? 'text-emerald-400' : v >= 60 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { l: '综合', v: scores.overall },
          { l: '自信度', v: scores.confidence },
          { l: '语速', v: scores.speed },
          { l: '语气词', v: scores.filler },
        ].map(s => (
          <div key={s.l} className="rounded-xl bg-zinc-800/50 p-3 text-center">
            <div className={`text-xl font-bold tabular-nums ${sc(s.v)}`}>{Math.round(s.v)}</div>
            <div className="mt-0.5 text-xs text-zinc-500">{s.l}</div>
          </div>
        ))}
      </div>

      {segment_text && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
          <div className="text-xs font-medium text-emerald-400">最新识别</div>
          <div className="mt-1 text-sm text-white">{segment_text}</div>
        </div>
      )}

      {full_text && (
        <div className="max-h-32 overflow-y-auto rounded-xl bg-zinc-800/50 p-3 text-sm text-zinc-300">{full_text}</div>
      )}

      {acoustic && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { l: '语速', v: Math.round(acoustic.speech_rate_wpm), u: '字/分' },
            { l: '音调', v: Math.round(acoustic.pitch_mean), u: 'Hz' },
            { l: '停顿', v: acoustic.pause_count, u: '次' },
            { l: '语气词', v: nlp?.filler_count || 0, u: '个' },
          ].map(m => (
            <div key={m.l} className="rounded-xl border border-zinc-800 p-3">
              <div className="text-xs text-zinc-500">{m.l}</div>
              <div className="mt-1 text-lg font-semibold text-white tabular-nums">{m.v} <span className="text-xs font-normal text-zinc-500">{m.u}</span></div>
            </div>
          ))}
        </div>
      )}

      {(nlp?.keyword_hits?.length ?? 0) > 0 && (
        <div className="flex flex-wrap gap-1.5">{nlp!.keyword_hits.map((kw: string, i: number) => (
          <span key={i} className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-400">{kw}</span>
        ))}</div>
      )}

      {suggestions && suggestions.length > 0 && (
        <div className="space-y-2">{suggestions.slice(0, 3).map((s: string, i: number) => (
          <div key={i} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-400">{s}</div>
        ))}</div>
      )}
    </div>
  )
}
