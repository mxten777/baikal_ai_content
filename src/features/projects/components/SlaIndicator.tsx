import { cn } from '@/lib/cn'
import type { SlaStatus } from '@/types/enums'
import { Clock, AlertTriangle, CheckCircle, AlertOctagon } from 'lucide-react'

interface SlaIndicatorProps {
  status: SlaStatus
  dueDate?: string | null   // YYYY-MM-DD
  compact?: boolean
  className?: string
}

const SLA_CONFIG: Record<SlaStatus, {
  label: string
  icon: typeof Clock
  color: string
  bg: string
  text: string
}> = {
  NORMAL: { label: '정상', icon: Clock, color: 'text-success-600', bg: 'bg-success-50', text: 'text-success-700' },
  DUE_SOON: { label: '마감 임박', icon: AlertTriangle, color: 'text-warning-600', bg: 'bg-warning-50', text: 'text-warning-700' },
  OVERDUE: { label: '기한 초과', icon: AlertOctagon, color: 'text-danger-600', bg: 'bg-danger-50', text: 'text-danger-700' },
  DELIVERED: { label: '납품 완료', icon: CheckCircle, color: 'text-slate-500', bg: 'bg-slate-100', text: 'text-slate-600' },
}

function formatDueDate(date: string): string {
  const d = new Date(date)
  const today = new Date()
  const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff < 0) return `${Math.abs(diff)}일 초과`
  if (diff === 0) return '오늘 마감'
  if (diff === 1) return '내일 마감'
  return `${diff}일 남음`
}

export function SlaIndicator({ status, dueDate, compact = false, className }: SlaIndicatorProps) {
  const config = SLA_CONFIG[status]
  const Icon = config.icon

  if (compact) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
          config.bg,
          config.text,
          className,
        )}
      >
        <Icon className="h-3 w-3" aria-hidden="true" />
        {config.label}
      </span>
    )
  }

  return (
    <div className={cn('flex items-center gap-2 rounded-lg px-3 py-2', config.bg, className)}>
      <Icon className={cn('h-4 w-4 flex-shrink-0', config.color)} aria-hidden="true" />
      <div>
        <p className={cn('text-sm font-medium', config.text)}>{config.label}</p>
        {dueDate && (
          <p className={cn('text-xs', config.text, 'opacity-75')}>
            {formatDueDate(dueDate)}
          </p>
        )}
      </div>
    </div>
  )
}
