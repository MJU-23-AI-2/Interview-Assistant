import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '面试助手 - AI 面试练习工具',
  description: 'AI 驱动的面试练习与语音分析工具',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
