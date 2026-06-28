import { cn } from '@/lib/cn'
import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react'
import type React from 'react'

type AlertType = 'info' | 'success' | 'warning' | 'error'

interface AlertProps {
  type?: AlertType
  title?: string
  children: React.ReactNode
  onDismiss?: () => void
  className?: string
}

const configs: Record<AlertType, { bg: string; border: string; text: string; icon: React.FC<{ className?: string }> }> = {
  info: {
    bg: 'bg-primary-50',
    border: 'border-primary-200',
    text: 'text-primary-800',
    icon: Info,
  },
  success: {
    bg: 'bg-success-50',
    border: 'border-success-200',
    text: 'text-success-800',
    icon: CheckCircle,
  },
  warning: {
    bg: 'bg-warning-50',
    border: 'border-warning-200',
    text: 'text-warning-800',
    icon: AlertTriangle,
  },
  error: {
    bg: 'bg-danger-50',
    border: 'border-danger-200',
    text: 'text-danger-800',
    icon: XCircle,
  },
}

export function Alert({ type = 'info', title, children, onDismiss, className }: AlertProps) {
  const config = configs[type]
  const Icon = config.icon

  return (
    <div
      role="alert"
      className={cn(
        'flex gap-3 rounded-lg border p-4',
        config.bg,
        config.border,
        config.text,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <div className="flex-1 text-sm">
        {title && <p className="mb-0.5 font-medium">{title}</p>}
        <div>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={cn(
            'flex-shrink-0 rounded p-0.5',
            'hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-current',
          )}
          aria-label="알림 닫기"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
