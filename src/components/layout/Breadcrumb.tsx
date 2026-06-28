import { Link, useMatches } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  if (items.length <= 1) return null

  return (
    <nav aria-label="breadcrumb" className={cn('flex items-center', className)}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={idx} className="flex items-center gap-1">
              {idx > 0 && (
                <ChevronRight className="h-3 w-3 flex-shrink-0 text-slate-300" aria-hidden="true" />
              )}
              {isLast || !item.to ? (
                <span
                  className={cn(
                    isLast ? 'font-medium text-slate-700' : 'text-slate-500',
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="hover:text-primary-600 hover:underline transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

// useMatches를 활용한 자동 Breadcrumb (라우트에 handle.breadcrumb 정의 시)
export function useBreadcrumbs(): BreadcrumbItem[] {
  const matches = useMatches()
  return matches
    .filter((m) => Boolean((m.handle as Record<string, unknown> | null)?.['breadcrumb']))
    .map((m) => (m.handle as { breadcrumb: BreadcrumbItem }).breadcrumb)
}
