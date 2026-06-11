import type { RealtimeUpdate, RealtimeScores } from '@/hooks/useRealtimeAnalysis'

interface LiveAnalysisPanelProps {
  update: RealtimeUpdate | null
  isRecording: boolean
}

export default function LiveAnalysisPanel({ update, isRecording }: LiveAnalysisPanelProps) {
  if (!update || !update.scores) {
    return (
      <div className="text-center py-8 text-gray-400">
        {isRecording ? '🎤 正在录音，等待分析...' : '📊 开始录音后显示实时分析'}
      </div>
    )
  }

  const { scores, segment_text, full_text, acoustic, nlp, suggestions } = update

  return (
    <div className="space-y-6">
      {/* 实时分数 */}
      <div className="grid grid-cols-4 gap-3">
        <ScoreCard label="综合" value={scores.overall} icon="🎯" />
        <ScoreCard label="自信度" value={scores.confidence} icon="💪" />
        <ScoreCard label="语速" value={scores.speed} icon="🏃" />
        <ScoreCard label="语气词" value={scores.filler} icon="💬" />
      </div>

      {/* 当前片段文本 */}
      {segment_text && (
        <div className="bg-indigo-50 rounded-lg p-4">
          <div className="text-xs text-indigo-500 mb-1">最新识别</div>
          <div className="text-indigo-900 font-medium">{segment_text}</div>
        </div>
      )}

      {/* 累积文本 */}
      {full_text && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-xs text-gray-500 mb-1">完整转写 ({full_text.length} 字)</div>
          <div className="text-gray-700 text-sm max-h-32 overflow-y-auto">{full_text}</div>
        </div>
      )}

      {/* 实时指标 */}
      {acoustic && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-gray-500 text-xs">语速</div>
            <div className="text-lg font-bold text-gray-800">
              {acoustic.speech_rate_wpm} <span className="text-xs text-gray-400">字/分</span>
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-gray-500 text-xs">音调</div>
            <div className="text-lg font-bold text-gray-800">
              {acoustic.pitch_mean} <span className="text-xs text-gray-400">Hz</span>
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-gray-500 text-xs">停顿</div>
            <div className="text-lg font-bold text-gray-800">
              {acoustic.pause_count} <span className="text-xs text-gray-400">次</span>
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-gray-500 text-xs">语气词</div>
            <div className="text-lg font-bold text-gray-800">
              {nlp?.filler_count || 0} <span className="text-xs text-gray-400">个</span>
            </div>
          </div>
        </div>
      )}

      {/* 关键词命中 */}
      {nlp && nlp.keyword_hits.length > 0 && (
        <div>
          <div className="text-xs text-gray-500 mb-2">🎯 命中关键词</div>
          <div className="flex flex-wrap gap-2">
            {nlp.keyword_hits.map((kw, i) => (
              <span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 实时建议 */}
      {suggestions && suggestions.length > 0 && (
        <div>
          <div className="text-xs text-gray-500 mb-2">💡 实时建议</div>
          <div className="space-y-2">
            {suggestions.slice(0, 2).map((s, i) => (
              <div key={i} className="bg-yellow-50 text-yellow-800 text-sm p-2 rounded-lg">
                {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// 分数组件
function ScoreCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  const getColor = (v: number) => {
    if (v >= 80) return 'text-green-600 bg-green-50'
    if (v >= 60) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  return (
    <div className={`rounded-lg p-3 text-center ${getColor(value)}`}>
      <div className="text-lg">{icon}</div>
      <div className="text-2xl font-bold">{Math.round(value)}</div>
      <div className="text-xs opacity-75">{label}</div>
    </div>
  )
}
