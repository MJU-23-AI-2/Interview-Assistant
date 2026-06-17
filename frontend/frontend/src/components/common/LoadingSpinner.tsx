'use client'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
}

export default function LoadingSpinner({ size = 'md', text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`animate-spin rounded-full border-[#E2E8F0] ${sizeClasses[size]}`}
        style={{
          borderTopColor: '#2563EB',
          borderRightColor: 'transparent',
        }}
      />
      {text && (
        <p className="mt-3 text-[#475569] text-sm">{text}</p>
      )}
    </div>
  )
}
