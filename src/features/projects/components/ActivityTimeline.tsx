import { cn } from '@/lib/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { ScrollText } from 'lucide-react'
import { getActivityLabel } from '@/services/activity.service'
import type { ActivityLog } from '@/types/tables'

interface ActivityTimelineProps {
  activities: ActivityLog[]
  maxItems?: number
  emptyMessage?: string
  className?: string
}

function relativeTime(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  const m = Math.floor(diff / 60_000)
  if (m < 1) return '방금'
  if (m < 60) return `${m}분 전`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 전`
  return new Date(ts).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const ACTOR_TYPE_COLORS: Record<string, string> = {
  staff: 'bg-secondary-100 text-secondary-700',
  org_user: 'bg-primary-100 text-primary-700',
  system: 'bg-slate-100 text-slate-600',
}

export function ActivityTimeline({
  activities,
  maxItems,
  emptyMessage = '활동 내역이 없습니다',
  className,
}: ActivityTimelineProps) {
  const visible = maxItems ? activities.slice(0, maxItems) : activities

  if (visible.length === 0) {
    return (
      <EmptyState
        title={emptyMessage}
        icon={ScrollText}
        size="sm"
        className={cn('py-8', className)}
      />
    )
  }

  return (
    <ol
      className={cn('relative border-l border-slate-100 pl-4', className)}
      aria-label="활동 타임라인"
    >
      {visible.map((log) => (
        <li key={log.id} className="mb-4 last:mb-0">
          {/* 타임라인 점 */}
          <span
            className="absolute -left-1.5 h-3 w-3 rounded-full border-2 border-white bg-slate-300"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-700">
                {getActivityLabel(log.action_code)}
              </span>
              {log.actor_type && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                    ACTOR_TYPE_COLORS[log.actor_type] ?? 'bg-slate-100 text-slate-600',
                  )}
                >
                  {log.actor_type === 'staff' ? '운영팀' : log.actor_type === 'org_user' ? '고객' : '시스템'}
                </span>
              )}
            </div>
            {log.resource_type && (
              <p className="text-xs text-slate-500">{log.resource_type}</p>
            )}
            <time className="text-[11px] text-slate-400">{relativeTime(log.created_at)}</time>
          </div>
        </li>
      ))}
    </ol>
  )
}
