import { useState, useRef, useCallback, useEffect } from 'react'

export interface RealtimeScores {
  overall: number
  confidence: number
  speed: number
  pause: number
  filler: number
  pitch: number
  energy: number
  structure: number | null
  keyword: number | null
}

export interface RealtimeUpdate {
  type: 'analysis_update' | 'final_result' | 'config_ok' | 'reset_ok' | 'error'
  segment_id?: number
  segment_text?: string
  full_text?: string
  duration?: number
  scores?: RealtimeScores
  acoustic?: {
    speech_rate_wpm: number
    pitch_mean: number
    energy_mean: number
    pause_count: number
    voicing_ratio: number
  }
  nlp?: {
    filler_count: number
    filler_ratio: number
    keyword_hits: string[]
    keyword_misses: string[]
  }
  suggestions?: string[]
  message?: string
}

export interface RealtimeState {
  isConnected: boolean
  isRecording: boolean
  duration: number
  updates: RealtimeUpdate[]
  latestUpdate: RealtimeUpdate | null
  error: string | null
}

export function useRealtimeAnalysis() {
  const [state, setState] = useState<RealtimeState>({
    isConnected: false,
    isRecording: false,
    duration: 0,
    updates: [],
    latestUpdate: null,
    error: null,
  })

  const wsRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const timerRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)

  // 清理
  useEffect(() => {
    return () => {
      disconnect()
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // 连接 WebSocket
  const connect = useCallback((mode: 'speech' | 'interview', jobTitle?: string, keywords?: string[]) => {
    const wsUrl = `ws://${window.location.hostname}:8000/ws/realtime`
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log('WebSocket 已连接')
      setState(prev => ({ ...prev, isConnected: true, error: null }))

      // 发送配置
      ws.send(JSON.stringify({
        action: 'config',
        mode,
        job_title: jobTitle,
        keywords: keywords || [],
      }))
    }

    ws.onmessage = (event) => {
      try {
        const data: RealtimeUpdate = JSON.parse(event.data)
        console.log('收到分析更新:', data)

        setState(prev => ({
          ...prev,
          updates: [...prev.updates, data],
          latestUpdate: data,
        }))
      } catch (e) {
        console.error('解析消息失败:', e)
      }
    }

    ws.onerror = (error) => {
      console.error('WebSocket 错误:', error)
      setState(prev => ({ ...prev, error: 'WebSocket 连接错误' }))
    }

    ws.onclose = () => {
      console.log('WebSocket 已断开')
      setState(prev => ({ ...prev, isConnected: false }))
    }

    wsRef.current = ws
  }, [])

  // 断开连接
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  // 开始录音
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })

      // 使用 MediaRecorder 录制 WebM
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      })

      mediaRecorderRef.current = mediaRecorder

      // 收集音频块
      mediaRecorder.ondataavailable = async (e) => {
        if (e.data.size > 0 && wsRef.current?.readyState === WebSocket.OPEN) {
          // 将 WebM 转换为 ArrayBuffer 发送
          const buffer = await e.data.arrayBuffer()
          wsRef.current.send(buffer)
        }
      }

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop())
      }

      // 每 1 秒发送一次数据
      mediaRecorder.start(1000)

      startTimeRef.current = Date.now()
      timerRef.current = window.setInterval(() => {
        setState(prev => ({
          ...prev,
          duration: (Date.now() - startTimeRef.current) / 1000,
        }))
      }, 100)

      setState(prev => ({
        ...prev,
        isRecording: true,
        duration: 0,
        updates: [],
        latestUpdate: null,
        error: null,
      }))
    } catch (err) {
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : '无法访问麦克风',
      }))
    }
  }, [])

  // 停止录音
  const stopRecording = useCallback(async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    setState(prev => ({ ...prev, isRecording: false }))

    // 发送 finalize 命令
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: 'finalize' }))
    }
  }, [])

  // 重置
  const reset = useCallback(() => {
    disconnect()
    setState({
      isConnected: false,
      isRecording: false,
      duration: 0,
      updates: [],
      latestUpdate: null,
      error: null,
    })
  }, [disconnect])

  return {
    ...state,
    connect,
    disconnect,
    startRecording,
    stopRecording,
    reset,
  }
}
