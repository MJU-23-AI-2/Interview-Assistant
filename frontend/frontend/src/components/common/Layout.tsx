'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = (p: string) => p === '/' ? pathname === '/' : pathname.startsWith(p)

  return (
    <div className="min-h-screen flex flex-col">
      {/* 导航栏 */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              </div>
              <span className="text-base font-semibold text-[#0F172A]">言之有物</span>
            </Link>

            {/* 导航链接 */}
            <nav className="flex items-center gap-1">
              {[
                { href: '/', label: '首页' },
                { href: '/record/speech', label: '演讲练习' },
                { href: '/record/interview', label: '面试模拟' },
              ].map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.href)
                      ? 'text-[#2563EB] bg-[#2563EB]/5'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="flex-1">{children}</main>

      {/* 页脚 */}
      <footer className="bg-[#0F172A] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid sm:grid-cols-3 gap-8 mb-8">
            {/* Logo */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-white">言之有物</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                AI 驱动的演讲与面试语音纠偏平台
              </p>
            </div>

            {/* 技术栈 */}
            <div>
              <h4 className="text-xs font-semibold text-white/80 uppercase tracking-wider mb-3">技术栈</h4>
              <ul className="space-y-1.5 text-xs text-white/50">
                <li>MIMO V2.5 语音识别</li>
                <li>Librosa 声学分析</li>
                <li>Jieba 中文分词</li>
                <li>FastAPI + Next.js</li>
              </ul>
            </div>

            {/* 快速开始 */}
            <div>
              <h4 className="text-xs font-semibold text-white/80 uppercase tracking-wider mb-3">快速开始</h4>
              <ul className="space-y-1.5 text-xs text-white/50">
                <li>
                  <Link href="/record/speech" className="hover:text-white transition-colors">
                    演讲练习
                  </Link>
                </li>
                <li>
                  <Link href="/record/interview" className="hover:text-white transition-colors">
                    面试模拟
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* 版权信息 */}
          <div className="border-t border-white/10 pt-5 text-center text-xs text-white/30">
            © 2026 言之有物 · AI 演讲与面试语音纠偏平台
          </div>
        </div>
      </footer>
    </div>
  )
}
