'use client'
import Link from 'next/link'
import Layout from '@/components/common/Layout'

export default function HomePage() {
  return (
    <Layout>
      <div className="min-h-screen">
        {/* Hero 区域 */}
        <section className="relative bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#7C3AED]/10 rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-36">
            <div className="text-center animate-fade-in-up">
              {/* 核心指标 */}
              <div className="flex items-center justify-center gap-6 sm:gap-10 mb-12">
                <MetricItem value="98%" label="识别准确率" />
                <div className="w-px h-10 bg-white/10" />
                <MetricItem value="3s" label="实时反馈" />
                <div className="w-px h-10 bg-white/10" />
                <MetricItem value="50+" label="分析维度" />
              </div>

              {/* 主标题 */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight">
                言之有物
              </h1>
              <p className="text-lg sm:text-xl text-white/60 mb-3 font-light">
                让每一句话都有力量
              </p>
              <p className="text-sm text-white/40 mb-10 max-w-md mx-auto">
                基于 MIMO 语音识别 + 声学分析 + NLP，实时检测语速、停顿、语气词、音调
              </p>

              {/* CTA 按钮 */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/record/speech"
                  className="btn-primary px-8 py-3.5 text-base inline-flex items-center justify-center gap-2.5"
                >
                  <MicIcon className="w-5 h-5" />
                  开始练习
                </Link>
                <Link
                  href="/record/interview"
                  className="btn-secondary px-8 py-3.5 text-base inline-flex items-center justify-center gap-2.5 bg-white/5 border-white/10 text-white hover:bg-white/10"
                >
                  <BriefcaseIcon className="w-5 h-5" />
                  面试模拟
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 功能模式 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
          <div className="grid sm:grid-cols-2 gap-4">
            <Link href="/record/speech" className="card p-6 group">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 flex items-center justify-center shrink-0">
                  <MicIcon className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A] mb-1 group-hover:text-[#2563EB] transition-colors">
                    演讲练习
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    练习演讲表达，获得专业的语音分析反馈
                  </p>
                </div>
              </div>
              <ul className="space-y-2.5 mb-5 pl-14">
                {['语速分析', '停顿检测', '语气词统计', '音调分析', '自信度评估'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-[#475569]">
                    <CheckIcon className="w-4 h-4 text-[#10B981] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-1.5 pl-14 text-sm font-medium text-[#2563EB]">
                <span>开始练习</span>
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>

            <Link href="/record/interview" className="card p-6 group">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/10 flex items-center justify-center shrink-0">
                  <BriefcaseIcon className="w-5 h-5 text-[#7C3AED]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A] mb-1 group-hover:text-[#7C3AED] transition-colors">
                    面试模拟
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    模拟面试场景，针对性提升面试表现
                  </p>
                </div>
              </div>
              <ul className="space-y-2.5 mb-5 pl-14">
                {['STAR 法则评估', '关键词命中', '回答结构分析', '综合语音分析', '岗位定制'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-[#475569]">
                    <CheckIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-1.5 pl-14 text-sm font-medium text-[#7C3AED]">
                <span>开始模拟</span>
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          </div>
        </section>

        {/* 核心技术 */}
        <section className="py-20 bg-white mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <p className="text-xs font-semibold text-[#2563EB] tracking-widest uppercase mb-2">核心技术</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-3">
                三大 AI 技术融合
              </h2>
              <p className="text-[#475569] text-sm max-w-lg mx-auto">
                语音识别、声学分析和自然语言处理，构建全方位的表达能力评估体系
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  icon: <SparklesIcon className="w-6 h-6" />,
                  title: 'MIMO 语音识别',
                  desc: '基于小米 MIMO V2.5 的高精度中文语音识别，实时转写语音内容',
                  color: 'text-[#2563EB]',
                  bg: 'bg-[#2563EB]/10'
                },
                {
                  icon: <ChartBarIcon className="w-6 h-6" />,
                  title: 'Librosa 声学分析',
                  desc: '提取基频、能量、停顿等声学特征，分析语速节奏和音调起伏',
                  color: 'text-[#7C3AED]',
                  bg: 'bg-[#7C3AED]/10'
                },
                {
                  icon: <ChatBubbleIcon className="w-6 h-6" />,
                  title: 'NLP 智能分析',
                  desc: '基于 Jieba 分词的语气词检测、关键词匹配和 STAR 结构评估',
                  color: 'text-[#10B981]',
                  bg: 'bg-[#10B981]/10'
                }
              ].map((tech) => (
                <div key={tech.title} className="p-5 rounded-xl border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all group">
                  <div className={`w-10 h-10 rounded-lg ${tech.bg} ${tech.color} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                    {tech.icon}
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A] mb-2">{tech.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{tech.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 使用流程 */}
        <section className="py-16 bg-[#F8FAFC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold text-[#2563EB] tracking-widest uppercase mb-2">使用流程</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                三步开始提升
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-8">
              {[
                { num: '01', title: '选择模式', desc: '演讲练习或面试模拟，根据你的需求选择' },
                { num: '02', title: '开始录音', desc: '点击麦克风，自然表达你的想法' },
                { num: '03', title: '查看报告', desc: '获取详细的分析报告和改进建议' },
              ].map((step) => (
                <div key={step.num} className="text-center">
                  <div className="text-3xl font-bold text-[#2563EB]/20 mb-3">{step.num}</div>
                  <h3 className="text-base font-semibold text-[#0F172A] mb-1.5">{step.title}</h3>
                  <p className="text-sm text-[#475569]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              准备好提升你的表达能力了吗？
            </h2>
            <p className="text-white/60 mb-8 text-sm">
              只需要一个麦克风，开始你的第一次练习
            </p>
            <Link
              href="/record/speech"
              className="btn-primary px-8 py-3.5 text-base inline-flex items-center justify-center gap-2.5"
            >
              <MicIcon className="w-5 h-5" />
              免费开始
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  )
}

// 核心指标组件
function MetricItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl sm:text-3xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-xs text-white/50">{label}</div>
    </div>
  )
}

// SVG 图标组件
function MicIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
    </svg>
  )
}

function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  )
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
  )
}

function ChartBarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
  )
}

function ChatBubbleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
    </svg>
  )
}
