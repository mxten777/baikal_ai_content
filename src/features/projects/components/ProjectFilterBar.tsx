import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ProjectFilters, ProjectSortOption } from '@/types/api'
import type { SlaStatus } from '@/types/enums'
import { CONTENT_TYPE_LABELS } from '@/lib/queryKeys'

interface ProjectFilterBarProps {
  filters: ProjectFilters
  sort: ProjectSortOption
  onFiltersChange: (f: ProjectFilters) => void
  onSortChange: (s: ProjectSortOption) => void
  className?: string
}

const SLA_OPTIONS: { value: SlaStatus; label: string }[] = [
  { value: 'NORMAL', label: '정상' },
  { value: 'DUE_SOON', label: '마감 임박' },
  { value: 'OVERDUE', label: '기한 초과' },
]

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: 'created_at_desc', label: '최신순' },
  { value: 'created_at_asc', label: '오래된순' },
  { value: 'due_date_asc', label: '마감일 빠른순' },
  { value: 'due_date_desc', label: '마감일 느린순' },
  { value: 'updated_at_desc', label: '최근 업데이트' },
]

const hasActiveFilters = (f: ProjectFilters): boolean =>
  Boolean(f.search || f.status?.length || f.content_type_id || f.sla_status || f.priority)

export function ProjectFilterBar({
  filters,
  sort,
  onFiltersChange,
  onSortChange,
  className,
}: ProjectFilterBarProps) {
  const set = (partial: Partial<ProjectFilters>) =>
    onFiltersChange({ ...filters, ...partial })

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* 검색 + 정렬 */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            placeholder="프로젝트 검색..."
            value={filters.search ?? ''}
            onChange={(e) => set({ search: e.target.value })}
            leftIcon={<Search className="h-4 w-4" />}
            rightIcon={
              filters.search ? (
                <button
                  type="button"
                  onClick={() => set({ search: '' })}
                  className="pointer-events-auto text-slate-400 hover:text-slate-600"
                  aria-label="검색어 초기화"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : undefined
            }
          />
        </div>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ProjectSortOption)}
          className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          aria-label="정렬 기준"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* 필터 칩 */}
      <div className="flex flex-wrap items-center gap-2">
        {/* 콘텐츠 유형 */}
        {Object.entries(CONTENT_TYPE_LABELS).map(([code, labels]) => (
          <button
            key={code}
            type="button"
            onClick={() => set({ content_type_id: filters.content_type_id === code ? undefined : code })}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              filters.content_type_id === code
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
            )}
          >
            {labels.ko}
          </button>
        ))}

        {/* SLA 필터 */}
        {SLA_OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => set({ sla_status: filters.sla_status === o.value ? undefined : o.value })}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              filters.sla_status === o.value
                ? 'border-warning-500 bg-warning-50 text-warning-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
            )}
          >
            {o.label}
          </button>
        ))}

        {/* 필터 초기화 */}
        {hasActiveFilters(filters) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onFiltersChange({})}
            leftIcon={<X className="h-3.5 w-3.5" />}
          >
            필터 초기화
          </Button>
        )}
      </div>
    </div>
  )
}
