'use client'
import { useEffect, useRef } from 'react'

export default function WaveformHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }

    const draw = () => {
      const width = canvas.offsetWidth
      const height = canvas.offsetHeight

      ctx.clearRect(0, 0, width, height)

      // 绘制多层波形
      const layers = [
        { amplitude: 30, frequency: 0.02, speed: 0.03, color: 'rgba(16, 185, 129, 0.25)' },
        { amplitude: 20, frequency: 0.03, speed: 0.04, color: 'rgba(5, 150, 105, 0.2)' },
        { amplitude: 15, frequency: 0.04, speed: 0.02, color: 'rgba(52, 211, 153, 0.15)' },
      ]

      layers.forEach(layer => {
        ctx.beginPath()
        ctx.moveTo(0, height / 2)

        for (let x = 0; x < width; x++) {
          const y = height / 2 +
            Math.sin(x * layer.frequency + time * layer.speed) * layer.amplitude +
            Math.sin(x * layer.frequency * 2 + time * layer.speed * 1.5) * layer.amplitude * 0.5

          ctx.lineTo(x, y)
        }

        ctx.strokeStyle = layer.color
        ctx.lineWidth = 2
        ctx.stroke()
      })

      // 绘制垂直线网格
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
      ctx.lineWidth = 1

      for (let x = 0; x < width; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      time++
      animationId = requestAnimationFrame(draw)
    }

    resize()
    draw()

    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ display: 'block' }}
    />
  )
}
