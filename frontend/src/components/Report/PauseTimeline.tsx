import type { PauseEvent } from '@/api/client'

interface PauseTimelineProps {
  pauses: PauseEvent[]
  duration: number
  score: number
}

export default function PauseTimeline({ pauses, duration, score }: PauseTimelineProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getPauseColor = (pause: PauseEvent) => {
    if (!pause.is_natural) return 'bg-red-400'
    return 'bg-yellow-400'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          {pauses.length} 次停顿
        </span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>

      {/* 时间轴可视化 */}
      <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden mb-4">
        {/* 背景进度条 */}
        <div className="absolute inset-0 bg-green-200 opacity-30" />

        {/* 停顿标记 */}
        {pauses.map((pause, index) => {
          const left = (pause.start_s / duration) * 100
          const width = ((pause.end_s - pause.start_s) / duration) * 100

          return (
            <div
              key={index}
              className={`absolute top-0 h-full ${getPauseColor(pause)} opacity-70`}
              style={{
                left: `${left}%`,
                width: `${Math.max(width, 0.5)}%`,
              }}
              title={`停顿 ${pause.duration_s.toFixed(2)}秒`}
            />
          )
        })}
      </div>

      {/* 停顿列表 */}
      <div className="space-y-2 max-h-32 overflow-y-auto">
        {pauses.slice(0, 5).map((pause, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
          >
            <span className="text-gray-600">
              {pause.start_s.toFixed(1)}s - {pause.end_s.toFixed(1)}s
            </span>
            <span
              className={`font-medium ${
                pause.is_natural ? 'text-yellow-600' : 'text-red-600'
              }`}
            >
              {pause.duration_s.toFixed(2)}s
              {!pause.is_natural && ' ⚠️'}
            </span>
          </div>
        ))}
        {pauses.length > 5 && (
          <div className="text-sm text-gray-400 text-center">
            还有 {pauses.length - 5} 次停顿...
          </div>
        )}
      </div>
    </div>
  )
}
