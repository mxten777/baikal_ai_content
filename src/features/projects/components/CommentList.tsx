import { cn } from '@/lib/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { MessageSquare, Lock } from 'lucide-react'
import type { Comment } from '@/types/tables'

interface CommentListProps {
  comments: Comment[]
  showInternalBadge?: boolean  // 어드민: 내부 메모 표시
  emptyMessage?: string
  className?: string
}

// 타임스탬프 → 상대 시간
function relativeTime(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  const m = Math.floor(diff / 60_000)
  if (m < 1) return '방금'
  if (m < 60) return `${m}분 전`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 전`
  const d = Math.floor(h / 24)
  return `${d}일 전`
}

const AUTHOR_TYPE_LABELS: Record<string, string> = {
  staff: '운영팀',
  org_user: '고객',
}

export function CommentList({
  comments,
  showInternalBadge = false,
  emptyMessage = '대화 내역이 없습니다',
  className,
}: CommentListProps) {
  if (comments.length === 0) {
    return (
      <EmptyState
        title={emptyMessage}
        icon={MessageSquare}
        size="sm"
        className={cn('py-8', className)}
      />
    )
  }

  return (
    <ul className={cn('flex flex-col gap-3', className)} role="list">
      {comments.map((comment) => {
        const isStaff = comment.author_type === 'staff'
        const isInternal = comment.is_internal

        return (
          <li
            key={comment.id}
            className={cn(
              'rounded-lg border p-4',
              isInternal
                ? 'border-amber-200 bg-amber-50'
                : 'border-slate-100 bg-white',
            )}
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {/* 아바타 */}
                <div
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
                    isStaff ? 'bg-secondary-100 text-secondary-700' : 'bg-primary-100 text-primary-700',
                  )}
                  aria-hidden="true"
                >
                  {AUTHOR_TYPE_LABELS[comment.author_type]?.charAt(0) ?? '?'}
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {AUTHOR_TYPE_LABELS[comment.author_type] ?? comment.author_type}
                </span>
                {showInternalBadge && isInternal && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    <Lock className="h-2.5 w-2.5" />
                    내부 메모
                  </span>
                )}
              </div>
              <time className="text-[11px] text-slate-400">{relativeTime(comment.created_at)}</time>
            </div>

            {/* 본문 */}
            <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
              {comment.body}
            </p>

            {/* 수정됨 표시 */}
            {comment.is_edited && (
              <p className="mt-1 text-[10px] text-slate-400">(수정됨)</p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
