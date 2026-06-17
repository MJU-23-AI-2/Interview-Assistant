'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const navLink = (href: string, label: string) => {
    const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
    return (
      <Link
        key={href}
        href={href}
        className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
          isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] text-white">
      {/* Navbar: logo 左, 功能键 右 */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-zinc-800/80 bg-[#0A0A0A]/70 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-6">
          {/* Logo - 靠浏览器最左 */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 text-xs font-bold text-white">助</span>
            <span className="text-base font-semibold text-white">面试助手</span>
          </Link>

          {/* 功能键 - 靠浏览器最右 */}
          <nav className="flex items-center gap-0.5">
            {navLink('/', '首页')}
            {navLink('/record/speech', '演讲练习')}
            {navLink('/record/interview', '面试模拟')}
          </nav>
        </div>
      </header>

      <main className="pt-14">{children}</main>

      <footer className="border-t border-zinc-800/80 py-8">
        <div className="mx-auto max-w-5xl px-6 text-center text-xs text-zinc-600">
          © 2026 面试助手 · AI 面试练习工具
        </div>
      </footer>
    </div>
  )
}
