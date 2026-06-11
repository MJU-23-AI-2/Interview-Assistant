import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'

interface ConfidenceScoreProps {
  score: number
}

export default function ConfidenceScore({ score }: ConfidenceScoreProps) {
  // 示例数据 (实际应该从后端获取各维度分数)
  const data = [
    { subject: '语速', score: 80 },
    { subject: '停顿', score: 75 },
    { subject: '语气词', score: 70 },
    { subject: '音调', score: 85 },
    { subject: '能量', score: 80 },
    { subject: '流畅度', score: 75 },
  ]

  const getColor = (score: number) => {
    if (score >= 80) return '#22c55e'
    if (score >= 60) return '#f59e0b'
    return '#ef4444'
  }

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
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold" style={{ color }}>
          {Math.round(score)}
        </div>
        <div className="text-sm text-gray-500">自信度评分</div>
      </div>
    </div>
  )
}
