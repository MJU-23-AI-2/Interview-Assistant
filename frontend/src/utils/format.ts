/**
 * 格式化秒数为 MM:SS
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * 获取分数对应的颜色
 */
export function getScoreColor(score: number): string {
  if (score >= 80) return '#22c55e' // green-500
  if (score >= 60) return '#f59e0b' // yellow-500
  return '#ef4444' // red-500
}

/**
 * 获取分数对应的 Tailwind 类
 */
export function getScoreClasses(score: number): { text: string; bg: string } {
  if (score >= 80) return { text: 'text-green-600', bg: 'bg-green-50' }
  if (score >= 60) return { text: 'text-yellow-600', bg: 'bg-yellow-50' }
  return { text: 'text-red-600', bg: 'bg-red-50' }
}
