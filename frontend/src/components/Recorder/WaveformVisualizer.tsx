import { useEffect, useRef } from 'react'

interface WaveformVisualizerProps {
  analyser: AnalyserNode | null
  isRecording: boolean
}

export default function WaveformVisualizer({ analyser, isRecording }: WaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number>(0)
  const lastFrameRef = useRef<ImageData | null>(null)

  useEffect(() => {
    if (!analyser || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置分析器参数
    analyser.fftSize = 2048
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    // 设置 canvas 尺寸
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * window.devicePixelRatio
      canvas.height = rect.height * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // 绘制波形
    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw)

      analyser.getByteTimeDomainData(dataArray)

      const width = canvas.width / window.devicePixelRatio
      const height = canvas.height / window.devicePixelRatio

      ctx.fillStyle = 'rgb(248, 250, 252)'
      ctx.fillRect(0, 0, width, height)

      ctx.lineWidth = 2
      ctx.strokeStyle = 'rgb(99, 102, 241)'
      ctx.beginPath()

      const sliceWidth = width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * height) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(width, height / 2)
      ctx.stroke()

      // 保存最后一帧
      lastFrameRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    }

    if (isRecording) {
      draw()
    } else if (lastFrameRef.current) {
      // 暂停时显示最后一帧
      ctx.putImageData(lastFrameRef.current, 0, 0)
    }

    return () => {
      cancelAnimationFrame(animationFrameRef.current)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [analyser, isRecording])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-24 sm:h-32 rounded-lg border border-gray-200 bg-gray-50"
    />
  )
}
