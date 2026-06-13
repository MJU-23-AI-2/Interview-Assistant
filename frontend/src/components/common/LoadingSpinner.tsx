import { clsx } from 'clsx'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}

export default function LoadingSpinner({ size = 'md', text, className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-14 w-14 border-4',
  }

  return (
    <div className={clsx('flex flex-col items-center justify-center', className)}>
      <div
        className={clsx(
          'animate-spin rounded-full border-gray-200 border-t-indigo-600',
          sizeClasses[size]
        )}
        style={{ borderTopColor: '#6366f1', borderRightColor: 'transparent' }}
      />
      {text && <p className="mt-4 text-gray-500 text-sm animate-pulse">{text}</p>}
    </div>
  )
}
