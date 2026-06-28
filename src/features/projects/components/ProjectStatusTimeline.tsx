import { cn } from '@/lib/cn'
import { toInternalStatusLabel, getStatusColor } from '@/lib/projectStatus'
import type { ProjectStatus } from '@/types/enums'

// 14단계 상태 순서 (어드민 전용)
const STATUS_ORDER: ProjectStatus[] = [
  'DRAFT',
  'SUBMITTED',
  'PENDING_INFO',
  'ACCEPTED',
  'PLANNING',
  'IN_PRODUCTION',
  'INTERNAL_REVIEW',
  'CLIENT_REVIEW',
  'REVISION_REQUESTED',
  'APPROVED',
  'DELIVERED',
  'COMPLETED',
]

// 비정상 종료 상태
const TERMINAL_STATES: ProjectStatus[] = ['CANCELLED', 'ARCHIVED']

const COLOR_DOT: Record<string, string> = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  green: 'bg-green-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
  indigo: 'bg-indigo-500',
}

interface ProjectStatusTimelineProps {
  currentStatus: ProjectStatus
  className?: string
}

export function ProjectStatusTimeline({ currentStatus, className }: ProjectStatusTimelineProps) {
  const isCancelled = TERMINAL_STATES.includes(currentStatus)
  const currentIdx = STATUS_ORDER.indexOf(currentStatus)

  return (
    <div className={cn('rounded-lg border border-slate-100 bg-white p-4', className)}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        진행 상태 (내부)
      </p>
      {isCancelled ? (
        <div className="flex items-center gap-2">
          <span className={cn('h-2.5 w-2.5 rounded-full', COLOR_DOT[getStatusColor(currentStatus)])} />
          <span className="text-sm font-medium text-slate-700">{toInternalStatusLabel(currentStatus)}</span>
        </div>
      ) : (
        <ol className="flex flex-col gap-0" aria-label="프로젝트 진행 단계">
          {STATUS_ORDER.map((status, idx) => {
            const isPast = idx < currentIdx
            const isActive = idx === currentIdx
            const isFuture = idx > currentIdx
            const color = getStatusColor(status)

            return (
              <li
                key={status}
                className={cn(
                  'relative flex items-center gap-3 py-1.5',
                  isFuture && 'opacity-40',
                )}
              >
                {/* 세로선 */}
                {idx < STATUS_ORDER.length - 1 && (
                  <div
                    className={cn(
                      'absolute left-[5px] top-[22px] h-[calc(100%-6px)] w-0.5',
                      isPast ? 'bg-green-300' : 'bg-slate-100',
                    )}
                    aria-hidden="true"
                  />
                )}
                {/* 점 */}
                <span
                  className={cn(
                    'relative h-3 w-3 flex-shrink-0 rounded-full',
                    isActive ? cn('ring-2 ring-offset-1', `ring-${color}-400`, COLOR_DOT[color]) : '',
                    isPast ? 'bg-green-400' : '',
                    isFuture ? 'bg-slate-200' : '',
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    'text-xs',
                    isActive ? 'font-semibold text-slate-800' : 'text-slate-500',
                  )}
                  aria-current={isActive ? 'step' : undefined}
                >
                  {toInternalStatusLabel(status)}
                  {isActive && (
                    <span className="ml-1.5 rounded-full bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-600">
                      현재
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
