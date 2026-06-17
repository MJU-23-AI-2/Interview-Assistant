'use client'

export default function LoadingSpinner({ size = 'md', text }: { size?: 'sm' | 'md' | 'lg'; text?: string }) {
  const sz = { sm: 'h-4 w-4 border-2', md: 'h-8 w-8 border-2', lg: 'h-10 w-10 border-2' }
  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`${sz[size]} animate-spin rounded-full border-zinc-700 border-t-white`} />
      {text && <p className="mt-3 text-sm text-zinc-400">{text}</p>}
    </div>
  )
}
