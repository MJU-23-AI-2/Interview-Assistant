'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Layout from '@/components/common/Layout'

export default function HomePage() {
  const [visible, setVisible] = useState(false)
  useEffect(() => { setVisible(true) }, [])

  const fade = (d: number) =>
    `transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`

  return (
    <Layout>
      <style>{`
        @keyframes wave {
          0%,100% { transform:scaleY(.15) }
          50% { transform:scaleY(1) }
        }
        @keyframes float {
          0%,100% { transform:translateY(0) }
          50% { transform:translateY(-12px) }
        }
        .animate-wave { animation: wave 1.2s ease-in-out infinite }
        .animate-float { animation: float 6s ease-in-out infinite }
      `}</style>

      {/* Hero */}
      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-6">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-500/10 via-green-500/5 to-transparent blur-3xl" />
          <div className="absolute bottom-20 right-1/4 h-64 w-64 rounded-full bg-emerald-500/5 blur-3xl animate-float" />
          <div className="absolute left-1/4 top-1/3 h-48 w-48 rounded-full bg-green-500/5 blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        </div>

        {/* Grid pattern */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.015]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        {/* Content */}
        <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
          {/* Badge */}
          <div style={{ transitionDelay: '0ms' }} className={`${fade(0)} mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-2`}>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-sm text-zinc-400">AI 驱动的面试练习工具</span>
          </div>

          {/* Heading */}
          <h1 style={{ transitionDelay: '100ms' }} className={`${fade(0)} mb-5 text-center text-5xl font-bold leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl`}>
            让每一句话
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 bg-clip-text text-transparent">
              都有力量
            </span>
          </h1>

          {/* Subtitle */}
          <p style={{ transitionDelay: '200ms' }} className={`${fade(0)} mb-10 max-w-lg text-base leading-relaxed text-zinc-400`}>
            融合语音识别、声学分析与 NLP 技术，实时检测语速、停顿、语气词与音调，助你从容应对每一次面试
          </p>

          {/* CTA buttons */}
          <div style={{ transitionDelay: '300ms' }} className={`${fade(0)} flex flex-col items-center gap-3 sm:flex-row`}>
            <Link
              href="/record/speech"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-black transition-all hover:bg-zinc-200 active:scale-[0.97]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
              开始练习
            </Link>
            <Link
              href="/record/interview"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-700 px-7 text-sm font-medium text-zinc-300 transition-all hover:border-zinc-500 hover:bg-zinc-900 active:scale-[0.97]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
              面试模拟
            </Link>
          </div>

          {/* Stats */}
          <div style={{ transitionDelay: '400ms' }} className={`${fade(0)} mt-14 flex items-center gap-8 sm:gap-12`}>
            <Stat v="98%" l="识别准确率" />
            <div className="h-10 w-px bg-zinc-800" />
            <Stat v="3s" l="实时反馈" />
            <div className="h-10 w-px bg-zinc-800" />
            <Stat v="50+" l="分析维度" />
          </div>
        </div>

        {/* Animated waveform bars at bottom */}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-1 px-6 py-4">
          {Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              className="animate-wave w-1 rounded-full bg-gradient-to-t from-emerald-500/40 to-green-500/20"
              style={{ animationDelay: `${i * 0.04}s`, height: '40px' }}
            />
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section className="px-6 pb-20 pt-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <p className={`${fade(0)} mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500`}>核心功能</p>
            <h2 style={{ transitionDelay: '100ms' }} className={`${fade(0)} text-3xl font-bold text-white`}>
              选择你的练习模式
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FeatureCard
              href="/record/speech"
              icon={
                <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              }
              title="演讲练习"
              desc="练习演讲表达，获得语速、停顿、语气词、音调、自信度等专业的语音分析反馈"
              tags={['语速', '停顿', '语气词', '音调', '自信度']}
              color="emerald"
            />
            <FeatureCard
              href="/record/interview"
              icon={
                <svg className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              }
              title="面试模拟"
              desc="模拟真实面试场景，运用 STAR 法则评估回答结构、关键词匹配与综合表现"
              tags={['STAR 法则', '关键词', '结构分析', '综合评分']}
              color="green"
            />
          </div>
        </div>
      </section>

      {/* Tech cards */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <p className={`${fade(0)} mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500`}>技术驱动</p>
            <h2 style={{ transitionDelay: '100ms' }} className={`${fade(0)} text-3xl font-bold text-white`}>
              三大 AI 引擎
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { n: '01', title: 'MIMO V2.5', desc: '小米高精度语音识别引擎，实时转写语音内容，识别准确率达 98%', color: 'text-emerald-400', bg: 'from-emerald-500/10 to-emerald-500/5' },
              { n: '02', title: 'Librosa', desc: '深度学习声学分析引擎，提取基频、能量、停顿等声学特征', color: 'text-green-400', bg: 'from-green-500/10 to-green-500/5' },
              { n: '03', title: 'NLP Engine', desc: 'Jieba 分词 + 智能语义分析，语气词检测、关键词匹配与结构评估', color: 'text-teal-400', bg: 'from-teal-500/10 to-teal-500/5' },
            ].map((t, i) => (
              <div key={i} className={`${fade(0)} group cursor-pointer rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6 transition-all hover:border-zinc-700 hover:bg-zinc-900`} style={{ transitionDelay: `${200 + i * 100}ms` }}>
                <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${t.bg}`}>
                  <span className={`text-lg font-bold ${t.color}`}>{t.n}</span>
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">{t.title}</h3>
                <p className="text-sm leading-relaxed text-zinc-400">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-5xl">
          <div className={`${fade(0)} mx-auto max-w-2xl rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-900/50 p-10 text-center sm:p-14`} style={{ transitionDelay: '400ms' }}>
            <h2 className="mb-3 text-3xl font-bold text-white sm:text-4xl">准备好提升表达能力了吗？</h2>
            <p className="mb-8 text-zinc-400">只需一个麦克风，立即开始你的第一次练习</p>
            <Link
              href="/record/speech"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-8 text-sm font-semibold text-black transition-all hover:bg-zinc-200 active:scale-[0.97]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
              免费开始
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}

function Stat({ v, l }: { v: string; l: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl font-bold text-white tabular-nums">{v}</div>
      <div className="mt-1 text-xs text-zinc-500">{l}</div>
    </div>
  )
}

function FeatureCard({ href, icon, title, desc, tags, color }: {
  href: string
  icon: React.ReactNode
  title: string
  desc: string
  tags: string[]
  color: string
}) {
  const colorClass = color === 'emerald' ? 'text-emerald-400' : 'text-green-400'

  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6 transition-all hover:border-zinc-700 hover:bg-zinc-900"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800/50 group-hover:scale-105 transition-transform">
        {icon}
      </div>
      <h3 className="mb-1.5 text-lg font-semibold text-white">{title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-zinc-400">{desc}</p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {tags.map(t => (
          <span key={t} className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-500">{t}</span>
        ))}
      </div>
      <div className={`mt-auto flex items-center gap-1.5 text-sm font-medium ${colorClass} group-hover:gap-2 transition-all`}>
        开始使用
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
      </div>
    </Link>
  )
}
