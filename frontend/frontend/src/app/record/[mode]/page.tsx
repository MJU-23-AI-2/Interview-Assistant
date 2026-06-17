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
  const params = useParams()
  const router = useRouter()
  const mode = params.mode as string
  const isInterview = mode === 'interview'
  const [inputMethod, setInputMethod] = useState<'realtime' | 'file'>('realtime')
  const [selectedJob, setSelectedJob] = useState<string | null>(null)
  const [keywords, setKeywords] = useState<string[]>([])
  const [presets, setPresets] = useState<KeywordPreset[]>([])

  const rt = useRealtimeStore()
  const fa = useAnalysisStore()

  useEffect(() => { getKeywordPresets().then(setPresets).catch(() => {}) }, [])

  useEffect(() => {
    if (inputMethod === 'realtime') rt.connect(isInterview ? 'interview' : 'speech', selectedJob || undefined, keywords.length ? keywords : undefined)
    return () => { if (inputMethod === 'realtime') rt.disconnect() }
  }, [inputMethod, isInterview])

  const handleStart = useCallback(async () => {
    if (!rt.isConnected) {
      rt.connect(isInterview ? 'interview' : 'speech', selectedJob || undefined, keywords.length ? keywords : undefined)
      await new Promise<void>(r => { const c = setInterval(() => { if (useRealtimeStore.getState().isConnected) { clearInterval(c); r() } }, 100); setTimeout(() => { clearInterval(c); r() }, 5000) })
    }
    if (useRealtimeStore.getState().isConnected) await rt.startRecording()
  }, [rt, isInterview, selectedJob, keywords])

  const handleJobSelect = (title: string) => {
    setSelectedJob(title || null)
    if (title) { const p = presets.find(x => x.job_title === title); if (p) setKeywords(p.keywords) }
    else setKeywords([])
  }

  const navigated = useRef(false)
  useEffect(() => {
    if (fa.job?.status === 'completed' && fa.job.result && !navigated.current) { navigated.current = true; router.push(`/report/${fa.job.job_id}`) }
  }, [fa.job, router])

  const fileRef = useRef<HTMLInputElement>(null)
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await fa.submit(file, isInterview ? 'interview' : 'speech', selectedJob || undefined, keywords.length ? keywords : undefined)
  }, [fa, isInterview, selectedJob, keywords])

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* 页面标题 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
              isInterview ? 'bg-[#7C3AED]/10 text-[#7C3AED]' : 'bg-[#2563EB]/10 text-[#2563EB]'
            }`}>
              {isInterview ? (
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              ) : (
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              )}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#0F172A]">
                {isInterview ? '面试模拟' : '演讲练习'}
              </h1>
              <p className="text-sm text-[#475569]">
                {isInterview ? '选择岗位，开始模拟面试' : '自然表达，获取实时反馈'}
              </p>
            </div>
          </div>

          {/* 输入方式切换 */}
          <div className="flex bg-[#F1F5F9] rounded-lg p-0.5">
            <button
              onClick={() => setInputMethod('realtime')}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
                inputMethod === 'realtime'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              实时分析
            </button>
            <button
              onClick={() => setInputMethod('file')}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
                inputMethod === 'file'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              文件上传
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* 面试岗位选择器 */}
          {isInterview && (
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-[#0F172A] mb-4">面试岗位设置</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#475569] mb-1.5">选择岗位</label>
                    <select
                      value={selectedJob || ''}
                      onChange={e => handleJobSelect(e.target.value)}
                      className="input text-sm"
                    >
                      <option value="">-- 请选择岗位 --</option>
                      {presets.map(p => (
                        <option key={p.job_title} value={p.job_title}>{p.job_title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#475569] mb-1.5">目标关键词</label>
                    <textarea
                      value={keywords.join(', ')}
                      onChange={e => setKeywords(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      rows={3}
                      className="input text-sm resize-none"
                      placeholder="输入关键词，用逗号分隔"
                    />
                  </div>
                  {selectedJob && (
                    <div className="flex items-center gap-2 p-3 bg-[#2563EB]/5 rounded-lg">
                      <span className="text-xs text-[#475569]">已选:</span>
                      <span className="text-xs font-medium text-[#2563EB]">{selectedJob}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 录音控制区 */}
          <div className={isInterview ? 'lg:col-span-1 order-1 lg:order-2' : 'lg:col-span-1 order-1'}>
            <div className="card p-6">
              {inputMethod === 'realtime' ? (
                <div className="space-y-6">
                  {/* 连接状态 */}
                  <div className="flex items-center justify-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${rt.isConnected ? 'bg-[#10B981]' : 'bg-[#94A3B8]'}`} />
                    <span className="text-xs text-[#475569]">
                      {rt.isConnected ? 'WebSocket 已连接' : '连接中...'}
                    </span>
                  </div>

                  {/* 录音控制 */}
                  <div className="flex flex-col items-center">
                    <div className="mb-5">
                      <span className="text-4xl sm:text-5xl font-mono font-bold text-[#0F172A] tabular-nums">
                        {formatTime(rt.duration)}
                      </span>
                    </div>

                    <div className="relative">
                      {rt.isRecording && (
                        <div className="absolute inset-0 rounded-full bg-[#EF4444]/20 recording-pulse" style={{ margin: -10 }} />
                      )}
                      <button
                        onClick={rt.isRecording ? rt.stopRecording : handleStart}
                        disabled={!rt.isRecording && !rt.isConnected}
                        className={`relative w-20 h-20 rounded-full font-bold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                          rt.isRecording
                            ? 'bg-[#EF4444] hover:bg-[#DC2626]'
                            : 'bg-gradient-to-br from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9]'
                        }`}
                      >
                        {rt.isRecording ? (
                          <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 24 24">
                            <rect x="6" y="6" width="12" height="12" rx="2" />
                          </svg>
                        ) : (
                          <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                          </svg>
                        )}
                      </button>
                    </div>

                    <div className="mt-3">
                      {rt.isRecording ? (
                        <div className="flex items-center gap-1.5 bg-[#EF4444]/5 px-3 py-1.5 rounded-full">
                          <div className="w-1.5 h-1.5 bg-[#EF4444] rounded-full animate-pulse" />
                          <span className="text-[#EF4444] text-xs font-medium">录音中...</span>
                        </div>
                      ) : (
                        <span className="text-xs text-[#94A3B8]">
                          {rt.isConnected ? '点击麦克风开始录音' : '等待连接...'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 波形动画 */}
                  {rt.isRecording && (
                    <div className="flex items-end justify-center gap-0.5 h-8">
                      {Array.from({ length: 16 }, (_, i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-[#2563EB]/40 rounded-full animate-wave-bar"
                          style={{
                            animationDelay: `${i * 0.05}s`,
                            height: '100%',
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* 错误提示 */}
                  {rt.error && (
                    <div className="flex items-start gap-2.5 p-3 bg-[#EF4444]/5 rounded-lg">
                      <svg className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                      </svg>
                      <span className="text-xs text-[#EF4444]">{rt.error}</span>
                    </div>
                  )}
                </div>
              ) : (
                fa.isAnalyzing ? (
                  <div className="py-10">
                    <LoadingSpinner size="lg" text="正在分析中，请稍候..." />
                    {fa.job?.progress && (
                      <div className="mt-6 space-y-2 max-w-xs mx-auto">
                        {['语音识别', '声学分析', '文本分析', '综合评分'].map((label, i) => {
                          const status = [fa.job!.progress!.asr, fa.job!.progress!.acoustic, fa.job!.progress!.nlp, fa.job!.progress!.scoring][i]
                          return (
                            <div
                              key={label}
                              className={`flex items-center justify-between p-2.5 rounded-lg text-sm ${
                                status === 'done'
                                  ? 'bg-[#10B981]/5 text-[#10B981]'
                                  : status === 'running'
                                  ? 'bg-[#2563EB]/5 text-[#2563EB]'
                                  : 'bg-[#F1F5F9] text-[#94A3B8]'
                              }`}
                            >
                              <span className="font-medium">{label}</span>
                              <span className={status === 'running' ? 'animate-spin' : ''}>
                                {status === 'done' ? '✓' : status === 'running' ? '○' : '·'}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
                    <div className="text-center py-8">
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="w-20 h-20 rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white hover:from-[#1D4ED8] hover:to-[#6D28D9] transition-all"
                      >
                        <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                      </button>
                      <p className="mt-3 text-sm text-[#475569]">点击上传音频文件</p>
                      <p className="text-xs text-[#94A3B8]">支持 WebM / WAV / OGG 格式</p>
                    </div>
                  </div>
                )
              )}

              {fa.error && (
                <div className="mt-4 flex items-start gap-2.5 p-3 bg-[#EF4444]/5 rounded-lg">
                  <svg className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  <span className="text-xs text-[#EF4444]">{fa.error}</span>
                </div>
              )}
            </div>
          </div>

          {/* 实时分析面板 */}
          <div className={isInterview ? 'lg:col-span-1 order-3' : 'lg:col-span-2 order-2'}>
            <div className="card p-5 lg:sticky lg:top-20">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
                <h2 className="text-sm font-semibold text-[#0F172A]">实时分析</h2>
              </div>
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

  if (!latestUpdate?.scores) {
    return (
      <div className="text-center py-10 text-[#94A3B8]">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#F1F5F9] flex items-center justify-center">
          <svg className="w-6 h-6 text-[#CBD5E1]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          </svg>
        </div>
        <p className="text-xs">{isRecording ? '正在录音，等待分析...' : '开始录音后显示实时分析'}</p>
      </div>
    )
  }

  const { scores, segment_text, full_text, acoustic, nlp, suggestions } = latestUpdate
  const getScoreColor = (v: number) => v >= 80 ? 'text-[#10B981]' : v >= 60 ? 'text-[#F59E0B]' : 'text-[#EF4444]'
  const getScoreBg = (v: number) => v >= 80 ? 'bg-[#10B981]/5' : v >= 60 ? 'bg-[#F59E0B]/5' : 'bg-[#EF4444]/5'

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* 分数概览 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: '综合', value: scores.overall },
          { label: '自信度', value: scores.confidence },
          { label: '语速', value: scores.speed },
          { label: '语气词', value: scores.filler },
        ].map(score => (
          <div key={score.label} className={`${getScoreBg(score.value)} rounded-lg p-2.5 text-center`}>
            <div className={`text-xl font-bold tabular-nums ${getScoreColor(score.value)}`}>
              {Math.round(score.value)}
            </div>
            <div className="text-[10px] text-[#475569] mt-0.5">{score.label}</div>
          </div>
        ))}
      </div>

      {/* 最新识别 */}
      {segment_text && (
        <div className="bg-[#2563EB]/5 rounded-lg p-3">
          <div className="text-[10px] text-[#2563EB] mb-1">最新识别</div>
          <div className="text-sm text-[#1D4ED8] font-medium">{segment_text}</div>
        </div>
      )}

      {/* 完整转写 */}
      {full_text && (
        <div className="bg-[#F8FAFC] rounded-lg p-3">
          <div className="text-[10px] text-[#475569] mb-1">完整转写 ({full_text.length} 字)</div>
          <div className="text-[#0F172A] text-xs max-h-24 overflow-y-auto leading-relaxed">{full_text}</div>
        </div>
      )}

      {/* 声学指标 */}
      {acoustic && (
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: '语速', value: Math.round(acoustic.speech_rate_wpm), unit: '字/分' },
            { label: '音调', value: Math.round(acoustic.pitch_mean), unit: 'Hz' },
            { label: '停顿', value: acoustic.pause_count, unit: '次' },
            { label: '语气词', value: nlp?.filler_count || 0, unit: '个' },
          ].map(metric => (
            <div key={metric.label} className="bg-white rounded-lg p-2.5 border border-[#E2E8F0]">
              <div className="text-[10px] text-[#475569]">{metric.label}</div>
              <div className="text-base font-bold text-[#0F172A] tabular-nums">
                {metric.value}
                <span className="text-[10px] text-[#94A3B8] ml-0.5">{metric.unit}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 关键词命中 */}
      {nlp && nlp.keyword_hits.length > 0 && (
        <div>
          <div className="text-[10px] text-[#475569] mb-1.5">命中关键词</div>
          <div className="flex flex-wrap gap-1.5">
            {nlp.keyword_hits.map((kw, i) => (
              <span key={i} className="px-2 py-0.5 bg-[#10B981]/10 text-[#10B981] rounded text-xs">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 实时建议 */}
      {suggestions && suggestions.length > 0 && (
        <div>
          <div className="text-[10px] text-[#475569] mb-1.5">实时建议</div>
          <div className="space-y-1.5">
            {suggestions.slice(0, 2).map((s, i) => (
              <div key={i} className="bg-[#F59E0B]/5 text-[#92400E] text-xs p-2.5 rounded-lg">
                {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
