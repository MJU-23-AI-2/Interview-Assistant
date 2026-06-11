import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface PitchChartProps {
  contour: number[]
  score: number
}

export default function PitchChart({ contour, score }: PitchChartProps) {
  // 将数据转换为图表格式
  const data = contour
    .filter((v) => v > 0)
    .map((value, index) => ({
      index,
      pitch: Math.round(value),
    }))

  // 采样显示 (最多显示 200 个点)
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
          平均: {contour.filter(v => v > 0).length > 0
            ? Math.round(contour.filter(v => v > 0).reduce((a, b) => a + b, 0) / contour.filter(v => v > 0).length)
            : 0} Hz
        </span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={sampledData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="index"
            tick={{ fontSize: 10 }}
            tickFormatter={(v) => `${v}s`}
          />
          <YAxis
            tick={{ fontSize: 10 }}
            domain={['auto', 'auto']}
            tickFormatter={(v) => `${v}Hz`}
          />
          <Tooltip
            formatter={(value: number) => [`${value} Hz`, '音调']}
            labelFormatter={(label) => `时间点 ${label}`}
          />
          <Line
            type="monotone"
            dataKey="pitch"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
