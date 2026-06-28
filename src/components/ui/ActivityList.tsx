import { cn } from '@/lib/cn'

export interface ActivityItem {
  id: string
  icon?: React.ReactNode
  title: string
  subtitle?: string
  timestamp: string
  badge?: React.ReactNode
  dot?: 'blue' | 'green' | 'amber' | 'red' | 'slate'
}

interface ActivityListProps {
  items: ActivityItem[]
  maxItems?: number
  className?: string
  emptyMessage?: string
}

const DOT_COLORS = {
  blue: 'bg-primary-500',
  green: 'bg-success-500',
  amber: 'bg-warning-500',
  red: 'bg-danger-500',
  slate: 'bg-slate-400',
}

// 타임스탬프 → 상대 시간
function relativeTime(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return '방금'
  if (minutes < 60) return `${minutes}분 전`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}시간 전`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}일 전`
  return new Date(timestamp).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
}

export function ActivityList({
  items,
  maxItems,
  className,
  emptyMessage = '활동 내역이 없습니다',
}: ActivityListProps) {
  const visible = maxItems ? items.slice(0, maxItems) : items

  if (visible.length === 0) {
    return (
      <div className={cn('py-8 text-center text-sm text-slate-400', className)}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <ul className={cn('divide-y divide-slate-50', className)} role="list">
      {visible.map((item) => (
        <li key={item.id} className="flex items-start gap-3 py-3">
          {/* 왼쪽: 아이콘 or 점 */}
          <div className="mt-0.5 flex-shrink-0">
            {item.icon ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                {item.icon}
              </div>
            ) : (
              <div className="mt-2 flex h-2 w-2 items-center justify-center">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    DOT_COLORS[item.dot ?? 'slate'],
                  )}
                />
              </div>
            )}
          </div>

          {/* 본문 */}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-800 truncate">{item.title}</p>
            {item.subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 truncate">{item.subtitle}</p>
            )}
          </div>

          {/* 오른쪽: 뱃지 + 시간 */}
          <div className="flex flex-shrink-0 flex-col items-end gap-1">
            {item.badge}
            <time className="text-[11px] text-slate-400">{relativeTime(item.timestamp)}</time>
          </div>
        </li>
      ))}
    </ul>
  )
}
