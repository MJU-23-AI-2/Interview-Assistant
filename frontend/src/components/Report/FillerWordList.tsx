import type { FillerWord } from '@/api/client'

interface FillerWordListProps {
  fillerWords: FillerWord[]
  score: number
}

export default function FillerWordList({ fillerWords, score }: FillerWordListProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getBarColor = (count: number) => {
    if (count <= 2) return 'bg-green-500'
    if (count <= 5) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (fillerWords.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-2">✨</div>
        <p className="text-gray-500">未检测到语气词</p>
        <p className={`text-sm font-medium mt-2 ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </p>
      </div>
    )
  }

  // 按出现次数排序
  const sorted = [...fillerWords].sort((a, b) => b.count - a.count)
  const maxCount = sorted[0]?.count || 1

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          共 {fillerWords.reduce((sum, w) => sum + w.count, 0)} 个语气词
        </span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>
      <div className="space-y-3 max-h-48 overflow-y-auto">
        {sorted.map((word, index) => (
          <div key={index} className="flex items-center space-x-3">
            <span className="text-sm font-medium text-gray-700 w-16 text-right">
              "{word.word}"
            </span>
            <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
              <div
                className={`h-full rounded-full ${getBarColor(word.count)}`}
                style={{ width: `${(word.count / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-sm text-gray-500 w-8">{word.count}次</span>
          </div>
        ))}
      </div>
    </div>
  )
}
