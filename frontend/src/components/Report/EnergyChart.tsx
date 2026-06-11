import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface EnergyChartProps {
  contour: number[]
  score: number
}

export default function EnergyChart({ contour, score }: EnergyChartProps) {
  // 将数据转换为图表格式
  const data = contour.map((value, index) => ({
    index,
    energy: Math.round(value * 1000) / 1000,
  }))

  // 采样显示
  const sampledData = data.length > 200
    ? data.filter((_, i) => i % Math.ceil(data.length / 200) === 0)
    : data

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          稳定性: {score >= 80 ? '优秀' : score >= 60 ? '良好' : '需提升'}
        </span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={sampledData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="index"
            tick={{ fontSize: 10 }}
            tickFormatter={(v) => `${v}s`}
          />
          <YAxis
            tick={{ fontSize: 10 }}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={(value: number) => [value.toFixed(3), '能量']}
            labelFormatter={(label) => `时间点 ${label}`}
          />
          <Area
            type="monotone"
            dataKey="energy"
            stroke="#22c55e"
            fill="#22c55e20"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
