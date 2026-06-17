import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 注意: rewrites 只代理 HTTP，不支持 WebSocket。
  // WebSocket 连接由前端直接连 ws://localhost:8000/ws/realtime，
  // 通过 NEXT_PUBLIC_WS_URL 环境变量可自定义地址。
  async rewrites() {
    return [
      { source: '/api/:path*', destination: 'http://localhost:8000/api/:path*' },
    ]
  },
}

export default nextConfig
