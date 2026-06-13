import type { RealtimeUpdate } from '@/hooks/useRealtimeAnalysis'
import { getScoreClasses } from '@/utils/format'

interface LiveAnalysisPanelProps {
  update: RealtimeUpdate | null
  isRecording: boolean
}

export default function LiveAnalysisPanel({ update, isRecording }: LiveAnalysisPanelProps) {
  if (!update || !update.scores) {
    return (
      <div className="text-center py-8 text-gray-400">
        <div className="text-4xl mb-3">🎤</div>
        <p className="text-sm">
          {isRecording ? '正在录音，等待分析...' : '开始录音后显示实时分析'}
        </p>
      </div>
    )
  }

  const { scores, segment_text, full_text, acoustic, nlp, suggestions } = update

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* 实时分数 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <ScoreCard label="综合" value={scores.overall} icon="🎯" />
        <ScoreCard label="自信度" value={scores.confidence} icon="💪" />
        <ScoreCard label="语速" value={scores.speed} icon="🏃" />
        <ScoreCard label="语气词" value={scores.filler} icon="💬" />
      </div>

      {/* 当前片段文本 */}
      {segment_text && (
        <div className="bg-indigo-50 rounded-lg p-3 sm:p-4 animate-fade-in">
          <div className="text-xs text-indigo-500 mb-1">最新识别</div>
          <div className="text-indigo-900 font-medium text-sm sm:text-base">{segment_text}</div>
        </div>
      )}

      {/* 累积文本 */}
      {full_text && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="text-xs text-gray-500 mb-1">完整转写 ({full_text.length} 字)</div>
          <div className="text-gray-700 text-sm max-h-24 sm:max-h-32 overflow-y-auto leading-relaxed">
            {full_text}
          </div>
        </div>
      )}

      {/* 实时指标 */}
      {acoustic && (
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <MetricCard label="语速" value={acoustic.speech_rate_wpm} unit="字/分" />
          <MetricCard label="音调" value={acoustic.pitch_mean} unit="Hz" />
          <MetricCard label="停顿" value={acoustic.pause_count} unit="次" />
          <MetricCard label="语气词" value={nlp?.filler_count || 0} unit="个" />
        </div>
      )}

      {/* 关键词命中 */}
      {nlp && nlp.keyword_hits.length > 0 && (
        <div>
          <div className="text-xs text-gray-500 mb-2">🎯 命中关键词</div>
          <div className="flex flex-wrap gap-2">
            {nlp.keyword_hits.map((kw, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs animate-fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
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
              <div
                key={i}
                className="bg-yellow-50 text-yellow-800 text-sm p-2 sm:p-3 rounded-lg animate-fade-in"
                style={{ animationDelay: `${i * 100}ms` }}
              >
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
  const { text, bg } = getScoreClasses(value)

  return (
    <div className={`${bg} rounded-lg p-2 sm:p-3 text-center transition-all duration-300`}>
      <div className="text-base sm:text-lg">{icon}</div>
      <div className={`text-xl sm:text-2xl font-bold ${text} tabular-nums`}>
        {Math.round(value)}
      </div>
      <div className="text-xs opacity-75">{label}</div>
    </div>
  )
}

// 指标卡片
function MetricCard({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="bg-white rounded-lg p-2 sm:p-3 border border-gray-100">
      <div className="text-gray-500 text-xs">{label}</div>
      <div className="text-base sm:text-lg font-bold text-gray-800 tabular-nums">
        {typeof value === 'number' ? Math.round(value) : value}
        <span className="text-xs text-gray-400 ml-1">{unit}</span>
      </div>
    </div>
  )
}
