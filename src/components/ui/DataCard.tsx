import { cn } from '@/lib/cn'
import type React from 'react'

interface DataCardProps {
  title?: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  noPadding?: boolean
}

// 테이블/리스트형 콘텐츠를 담는 카드 컨테이너
export function DataCard({
  title,
  subtitle,
  action,
  children,
  className,
  noPadding = false,
}: DataCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-100 bg-white shadow-card',
        className,
      )}
    >
      {/* 헤더 */}
      {(title || action) && (
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action && <div className="flex flex-shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}

      {/* 본문 */}
      <div className={cn(!noPadding && 'px-5 py-4')}>{children}</div>
    </div>
  )
}
