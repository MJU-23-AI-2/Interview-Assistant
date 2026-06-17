'use client'
import { create } from 'zustand'

export interface RealtimeScores {
  overall: number; confidence: number; speed: number; pause: number
  filler: number; pitch: number; energy: number; structure: number | null; keyword: number | null
}

export interface RealtimeUpdate {
  type: string; segment_id?: number; segment_text?: string; full_text?: string; duration?: number
  scores?: RealtimeScores
  acoustic?: { speech_rate_wpm: number; pitch_mean: number; energy_mean: number; pause_count: number; voicing_ratio: number }
  nlp?: { filler_count: number; filler_ratio: number; keyword_hits: string[]; keyword_misses: string[] }
  suggestions?: string[]; message?: string
}

function getWsUrl(): string {
  // 运行时注入（最高优先级）
  if (typeof window !== 'undefined' && (window as any).__WS_URL__) return (window as any).__WS_URL__
  // 环境变量
  if (process.env.NEXT_PUBLIC_WS_URL) return process.env.NEXT_PUBLIC_WS_URL
  // 默认：使用页面 hostname + 后端端口 8000（兼容 localhost 和局域网 IP 访问）
  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${protocol}//${window.location.hostname}:8000/ws/realtime`
  }
  return 'ws://localhost:8000/ws/realtime'
}

interface State {
  isConnected: boolean; isRecording: boolean; duration: number
  updates: RealtimeUpdate[]; latestUpdate: RealtimeUpdate | null; error: string | null
  ws: WebSocket | null; audioCtx: AudioContext | null; stream: MediaStream | null
  timer: number | null; startTime: number
  connect: (mode: string, jobTitle?: string, keywords?: string[]) => void
  disconnect: () => void
  startRecording: () => Promise<void>
  stopRecording: () => void
  reset: () => void
}

export const useRealtimeStore = create<State>((set, get) => ({
  isConnected: false, isRecording: false, duration: 0,
  updates: [], latestUpdate: null, error: null,
  ws: null, audioCtx: null, stream: null, timer: null, startTime: 0,

  connect(mode, jobTitle, keywords) {
    // 如果已有连接，先关闭旧的
    const existing = get().ws
    if (existing && (existing.readyState === WebSocket.OPEN || existing.readyState === WebSocket.CONNECTING)) {
      existing.close()
    }

    const url = getWsUrl()
    const ws = new WebSocket(url)

    ws.onopen = () => {
      set({ isConnected: true, error: null })
      ws.send(JSON.stringify({ action: 'config', mode, job_title: jobTitle, keywords: keywords || [] }))
    }

    ws.onmessage = (e) => {
      try {
        const data: RealtimeUpdate = JSON.parse(e.data)
        set((s) => ({ updates: [...s.updates, data], latestUpdate: data }))
      } catch { /* 忽略解析失败 */ }
    }

    ws.onerror = () => {
      set({ error: `WebSocket 连接失败 — 请确认后端服务已启动 (${url})` })
    }

    ws.onclose = (e) => {
      set({ isConnected: false })
      // 非正常关闭时给出更具体的原因
      if (e.code === 1006) {
        set({ error: 'WebSocket 异常关闭 — 后端可能已停止' })
      } else if (e.code === 1000) {
        // 正常关闭，不显示错误
      } else if (!get().error) {
        set({ error: `WebSocket 已断开 (code: ${e.code})` })
      }
    }

    set({ ws })
  },

  disconnect() {
    const { ws, stream, audioCtx, timer } = get()
    // 先移除 onclose 避免 disconnect 触发错误提示
    if (ws) ws.onclose = null
    ws?.close()
    stream?.getTracks().forEach(t => t.stop())
    audioCtx?.close()
    if (timer) clearInterval(timer)
    set({ ws: null, stream: null, audioCtx: null, timer: null, isConnected: false })
  },

  async startRecording() {
    if (!navigator?.mediaDevices?.getUserMedia) {
      set({ error: '浏览器不支持麦克风访问，请使用 Chrome/Edge 浏览器并通过 HTTPS/localhost 访问' })
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true }
      })
      const audioCtx = new AudioContext()
      await audioCtx.audioWorklet.addModule('/audio-processor.js')
      const source = audioCtx.createMediaStreamSource(stream)
      const node = new AudioWorkletNode(audioCtx, 'audio-processor')
      const { ws } = get()
      node.port.onmessage = (e) => {
        if (ws?.readyState === WebSocket.OPEN) ws.send(e.data as ArrayBuffer)
      }
      source.connect(node)
      const startTime = Date.now()
      const timer = window.setInterval(() => set({ duration: (Date.now() - startTime) / 1000 }), 100)
      set({ isRecording: true, duration: 0, updates: [], latestUpdate: null, error: null, stream, audioCtx, timer, startTime })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '无法访问麦克风' })
    }
  },

  stopRecording() {
    const { stream, audioCtx, timer, ws } = get()
    stream?.getTracks().forEach(t => t.stop()); audioCtx?.close()
    if (timer) clearInterval(timer)
    set({ isRecording: false, stream: null, audioCtx: null, timer: null })
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: 'finalize' }))
  },

  reset() {
    get().disconnect()
    set({ isConnected: false, isRecording: false, duration: 0, updates: [], latestUpdate: null, error: null })
  },
}))
