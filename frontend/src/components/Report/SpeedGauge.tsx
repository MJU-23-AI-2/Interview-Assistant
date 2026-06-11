import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface SpeedGaugeProps {
  wpm: number
  score: number
}

export default function SpeedGauge({ wpm, score }: SpeedGaugeProps) {
  const getColor = (score: number) => {
    if (score >= 80) return '#22c55e'
    if (score >= 60) return '#f59e0b'
    return '#ef4444'
  }

  const getLabel = (wpm: number) => {
    if (wpm < 120) return '过慢'
    if (wpm < 180) return '偏慢'
    if (wpm <= 280) return '理想'
    if (wpm <= 350) return '偏快'
    return '过快'
  }

  const color = getColor(score)
  const data = [
    { name: 'score', value: score },
    { name: 'remaining', value: 100 - score },
  ]

  return (
    <div className="text-center">
      <div className="relative w-32 h-32 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={40}
              outerRadius={55}
              paddingAngle={0}
              dataKey="value"
            >
              <Cell fill={color} />
              <Cell fill="#e5e7eb" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold" style={{ color }}>
            {Math.round(wpm)}
          </span>
        </div>
      </div>
      <div className="mt-2 text-sm text-gray-500">字/分钟</div>
      <div
        className="mt-1 text-sm font-medium px-3 py-1 rounded-full inline-block"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {getLabel(wpm)}
      </div>
    </div>
  )
}
