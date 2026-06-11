interface KeywordHitsProps {
  hits: string[]
  misses: string[]
  score: number
}

export default function KeywordHits({ hits, misses, score }: KeywordHitsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          命中 {hits.length}/{hits.length + misses.length} 个关键词
        </span>
        <span className={`text-sm font-medium ${getScoreColor(score)}`}>
          {Math.round(score)} 分
        </span>
      </div>

      {/* 命中的关键词 */}
      {hits.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-green-700 mb-2">✅ 命中的关键词</h4>
          <div className="flex flex-wrap gap-2">
            {hits.map((keyword, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 未命中的关键词 */}
      {misses.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-500 mb-2">❌ 未命中的关键词</h4>
          <div className="flex flex-wrap gap-2">
            {misses.map((keyword, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-sm"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 无关键词 */}
      {hits.length === 0 && misses.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          未设置目标关键词
        </div>
      )}
    </div>
  )
}
