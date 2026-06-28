import { cn } from '@/lib/cn'
import type { LucideIcon } from 'lucide-react'

type StatCardTrend = 'up' | 'down' | 'neutral'
type StatCardVariant = 'default' | 'primary' | 'warning' | 'danger' | 'success'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: LucideIcon
  trend?: StatCardTrend
  trendLabel?: string
  variant?: StatCardVariant
  className?: string
  loading?: boolean
}

const variantStyles: Record<StatCardVariant, { bg: string; iconBg: string; iconText: string }> = {
  default: { bg: 'bg-white', iconBg: 'bg-slate-100', iconText: 'text-slate-600' },
  primary: { bg: 'bg-white', iconBg: 'bg-primary-50', iconText: 'text-primary-600' },
  warning: { bg: 'bg-white', iconBg: 'bg-warning-50', iconText: 'text-warning-600' },
  danger: { bg: 'bg-white', iconBg: 'bg-danger-50', iconText: 'text-danger-600' },
  success: { bg: 'bg-white', iconBg: 'bg-success-50', iconText: 'text-success-600' },
}

const trendStyles: Record<StatCardTrend, { text: string; symbol: string }> = {
  up: { text: 'text-success-600', symbol: '↑' },
  down: { text: 'text-danger-600', symbol: '↓' },
  neutral: { text: 'text-slate-500', symbol: '—' },
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  variant = 'default',
  className,
  loading = false,
}: StatCardProps) {
  const styles = variantStyles[variant]

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-100 p-5 shadow-card',
        styles.bg,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          {loading ? (
            <div className="mt-2 h-8 w-24 animate-pulse rounded bg-slate-100" />
          ) : (
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-900">
              {value}
            </p>
          )}
          {(subtitle || (trend && trendLabel)) && (
            <div className="mt-1 flex items-center gap-1.5">
              {trend && trendLabel && (
                <span className={cn('text-xs font-medium', trendStyles[trend].text)}>
                  {trendStyles[trend].symbol} {trendLabel}
                </span>
              )}
              {subtitle && !trendLabel && (
                <span className="text-xs text-slate-500">{subtitle}</span>
              )}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
              styles.iconBg,
            )}
          >
            <Icon className={cn('h-5 w-5', styles.iconText)} aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  )
}
