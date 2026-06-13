import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'

interface ConfidenceScoreProps {
  score: number
  scores?: {
    speed?: number
    pause?: number
    filler?: number
    pitch?: number
    energy?: number
  }
}

export default function ConfidenceScore({ score, scores }: ConfidenceScoreProps) {
  const getColor = (v: number) => {
    if (v >= 80) return '#22c55e'
    if (v >= 60) return '#f59e0b'
    return '#ef4444'
  }

  // 使用真实数据，如果没有则使用默认值
  const data = [
    { subject: '语速', score: scores?.speed ?? 0 },
    { subject: '停顿', score: scores?.pause ?? 0 },
    { subject: '语气词', score: scores?.filler ?? 0 },
    { subject: '音调', score: scores?.pitch ?? 0 },
    { subject: '能量', score: scores?.energy ?? 0 },
  ]

  const color = getColor(score)

  return (
    <div className="text-center">
      <div className="relative w-48 h-48 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fontSize: 11, fill: '#6b7280' }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={{ fontSize: 10 }}
            />
            <Radar
              name="自信度"
              dataKey="score"
              stroke={color}
              fill={color}
              fillOpacity={0.3}
              isAnimationActive={true}
              animationDuration={800}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold tabular-nums" style={{ color }}>
          {Math.round(score)}
        </div>
        <div className="text-sm text-gray-500">自信度评分</div>
      </div>
    </div>
  )
}
