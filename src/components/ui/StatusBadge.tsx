import { cn } from '@/lib/cn'
import type { ProjectStatus, SlaStatus } from '@/types/enums'
import {
  toInternalStatusLabel,
  toClientStatusLabel,
  getStatusColor,
  getClientStatusColor,
  type ClientProjectStatus,
  type StatusColor,
} from '@/lib/projectStatus'

type BadgeSize = 'sm' | 'md'

interface StatusBadgeProps {
  status: ProjectStatus
  mode?: 'internal' | 'client'
  size?: BadgeSize
  className?: string
}

interface SlaStatusBadgeProps {
  status: SlaStatus
  size?: BadgeSize
  className?: string
}

interface GenericBadgeProps {
  label: string
  color: StatusColor
  size?: BadgeSize
  dot?: boolean
  className?: string
}

// 색상 → Tailwind 클래스 매핑
const COLOR_MAP: Record<StatusColor, { bg: string; text: string; dot: string }> = {
  slate: { bg: 'bg-slate-100', text: 'text-slate-700', dot: 'bg-slate-400' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  green: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
  red: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500' },
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-[10px] gap-1',
  md: 'px-2 py-0.5 text-xs gap-1.5',
}

// 범용 Badge
export function Badge({ label, color, size = 'md', dot = false, className }: GenericBadgeProps) {
  const c = COLOR_MAP[color]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        c.bg,
        c.text,
        sizeStyles[size],
        className,
      )}
    >
      {dot && (
        <span className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', c.dot)} aria-hidden="true" />
      )}
      {label}
    </span>
  )
}

// 프로젝트 상태 Badge (내부 / 고객 모드 전환)
export function StatusBadge({ status, mode = 'internal', size = 'md', className }: StatusBadgeProps) {
  const label = mode === 'client' ? toClientStatusLabel(status) : toInternalStatusLabel(status)
  const color = mode === 'client'
    ? getClientStatusColor(toClientStatusLabel(status) as unknown as ClientProjectStatus)
    : getStatusColor(status)

  return <Badge label={label} color={color} size={size} dot className={className} />
}

// SLA 상태 Badge
const SLA_CONFIG: Record<SlaStatus, { label: string; color: StatusColor }> = {
  NORMAL: { label: '정상', color: 'green' },
  DUE_SOON: { label: '마감 임박', color: 'amber' },
  OVERDUE: { label: '기한 초과', color: 'red' },
  DELIVERED: { label: '납품 완료', color: 'slate' },
}

export function SlaStatusBadge({ status, size = 'md', className }: SlaStatusBadgeProps) {
  const config = SLA_CONFIG[status]
  return <Badge label={config.label} color={config.color} size={size} dot className={className} />
}

// 우선순위 Badge
const PRIORITY_CONFIG: Record<string, { label: string; color: StatusColor }> = {
  low: { label: '낮음', color: 'slate' },
  normal: { label: '보통', color: 'blue' },
  high: { label: '높음', color: 'amber' },
  urgent: { label: '긴급', color: 'red' },
}

export function PriorityBadge({ priority, size = 'md', className }: { priority: string; size?: BadgeSize; className?: string }) {
  const config = PRIORITY_CONFIG[priority] ?? { label: priority, color: 'slate' as StatusColor }
  return <Badge label={config.label} color={config.color} size={size} className={className} />
}

// 구독 상태 Badge
const SUBSCRIPTION_CONFIG: Record<string, { label: string; color: StatusColor }> = {
  active: { label: '활성', color: 'green' },
  suspended: { label: '정지', color: 'red' },
  expired: { label: '만료', color: 'slate' },
  cancelled: { label: '해지', color: 'slate' },
}

export function SubscriptionBadge({ status, size = 'md', className }: { status: string; size?: BadgeSize; className?: string }) {
  const config = SUBSCRIPTION_CONFIG[status] ?? { label: status, color: 'slate' as StatusColor }
  return <Badge label={config.label} color={config.color} size={size} className={className} />
}
