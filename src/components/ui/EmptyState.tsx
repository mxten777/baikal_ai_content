import { cn } from '@/lib/cn'
import type { LucideIcon } from 'lucide-react'
import { FileX2 } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: LucideIcon
  action?: React.ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeStyles = {
  sm: { wrapper: 'py-6', iconBox: 'h-10 w-10', icon: 'h-5 w-5', title: 'text-sm', desc: 'text-xs' },
  md: { wrapper: 'py-10', iconBox: 'h-12 w-12', icon: 'h-6 w-6', title: 'text-base', desc: 'text-sm' },
  lg: { wrapper: 'py-16', iconBox: 'h-16 w-16', icon: 'h-8 w-8', title: 'text-lg', desc: 'text-sm' },
}

export function EmptyState({
  title,
  description,
  icon: Icon = FileX2,
  action,
  className,
  size = 'md',
}: EmptyStateProps) {
  const s = sizeStyles[size]

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        s.wrapper,
        className,
      )}
    >
      <div
        className={cn(
          'mb-3 flex items-center justify-center rounded-full bg-slate-100',
          s.iconBox,
        )}
      >
        <Icon className={cn('text-slate-400', s.icon)} aria-hidden="true" />
      </div>
      <p className={cn('font-medium text-slate-700', s.title)}>{title}</p>
      {description && (
        <p className={cn('mt-1 text-slate-500', s.desc)}>{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
