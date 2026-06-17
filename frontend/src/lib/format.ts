export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function getScoreClasses(score: number) {
  if (score >= 80) return { text: 'text-green-600', bg: 'bg-green-50' }
  if (score >= 60) return { text: 'text-yellow-600', bg: 'bg-yellow-50' }
  return { text: 'text-red-600', bg: 'bg-red-50' }
}
