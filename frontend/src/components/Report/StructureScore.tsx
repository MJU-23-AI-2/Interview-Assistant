import type { AnswerStructure } from '@/api/client'

interface StructureScoreProps {
  structure: AnswerStructure | null
  score: number
}

export default function StructureScore({ structure, score }: StructureScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  if (!structure) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">暂无结构分析数据</p>
      </div>
    )
  }

  const starComponents = [
    { label: '情境 (Situation)', value: structure.has_situation, icon: '🎬' },
    { label: '任务 (Task)', value: structure.has_task, icon: '🎯' },
    { label: '行动 (Action)', value: structure.has_action, icon: '⚡' },
    { label: '结果 (Result)', value: structure.has_result, icon: '🏆' },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">STAR 法则评估</span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>

      {/* STAR 组件 */}
      <div className="space-y-3">
        {starComponents.map((comp, index) => (
          <div
            key={index}
            className={`flex items-center space-x-3 p-3 rounded-lg ${
              comp.value ? 'bg-green-50' : 'bg-gray-50'
            }`}
          >
            <span className="text-xl">{comp.icon}</span>
            <span
              className={`flex-1 text-sm ${
                comp.value ? 'text-green-700 font-medium' : 'text-gray-500'
              }`}
            >
              {comp.label}
            </span>
            <span
              className={`text-sm ${
                comp.value ? 'text-green-500' : 'text-gray-400'
              }`}
            >
              {comp.value ? '✓ 检测到' : '✗ 未检测到'}
            </span>
          </div>
        ))}
      </div>

      {/* 段落统计 */}
      <div className="mt-4 text-sm text-gray-500 text-center">
        回答段落数: {structure.paragraph_count}
      </div>
    </div>
  )
}
