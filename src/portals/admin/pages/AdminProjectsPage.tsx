import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { StatusBadge, SlaStatusBadge, PriorityBadge, Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ADMIN_MOCK_PROJECTS } from '@/mock/admin.mock'
import { buildRoute } from '@/constants/routes'
import type { ProjectStatus, SlaStatus, ProjectPriority } from '@/types/enums'
import { cn } from '@/lib/cn'

const ALL_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: 'SUBMITTED', label: '제출됨' },
  { value: 'PENDING_INFO', label: '정보 요청' },
  { value: 'ACCEPTED', label: '접수됨' },
  { value: 'PLANNING', label: '기획 중' },
  { value: 'IN_PRODUCTION', label: '제작 중' },
  { value: 'INTERNAL_REVIEW', label: '내부 검토' },
  { value: 'CLIENT_REVIEW', label: '고객 검토' },
  { value: 'REVISION_REQUESTED', label: '수정 요청' },
  { value: 'APPROVED', label: '승인됨' },
  { value: 'DELIVERED', label: '납품됨' },
  { value: 'COMPLETED', label: '완료' },
  { value: 'CANCELLED', label: '취소됨' },
]

const CONTENT_TYPES = ['음악', '보이스', '스크립트', '영상', '이미지']
const PRIORITIES: { value: ProjectPriority; label: string }[] = [
  { value: 'urgent', label: '긴급' },
  { value: 'high', label: '높음' },
  { value: 'normal', label: '보통' },
  { value: 'low', label: '낮음' },
]
const SLA_OPTIONS: { value: SlaStatus; label: string }[] = [
  { value: 'OVERDUE', label: '기한 초과' },
  { value: 'DUE_SOON', label: '마감 임박' },
  { value: 'NORMAL', label: '정상' },
]
const ASSIGNEES = ['김민준', '박서연', '이지훈', '최민아']

interface Filters {
  status: ProjectStatus | ''
  contentType: string
  priority: ProjectPriority | ''
  sla: SlaStatus | ''
  assignee: string
}

const EMPTY_FILTERS: Filters = { status: '', contentType: '', priority: '', sla: '', assignee: '' }

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T | ''
  options: { value: T; label: string }[]
  onChange: (v: T | '') => void
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T | '')}
      className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-100"
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

export function AdminProjectsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState<'dueDate' | 'createdAt' | 'priority'>('dueDate')

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length

  const filtered = useMemo(() => {
    let list = [...ADMIN_MOCK_PROJECTS]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.title.toLowerCase().includes(q) || p.orgName.toLowerCase().includes(q) || p.requester.toLowerCase().includes(q))
    }
    if (filters.status) list = list.filter((p) => p.status === filters.status)
    if (filters.contentType) list = list.filter((p) => p.contentType === filters.contentType)
    if (filters.priority) list = list.filter((p) => p.priority === filters.priority)
    if (filters.sla) list = list.filter((p) => p.slaStatus === filters.sla)
    if (filters.assignee === '__unassigned') list = list.filter((p) => !p.assignee)
    else if (filters.assignee) list = list.filter((p) => p.assignee === filters.assignee)

    const PRIORITY_ORDER: Record<ProjectPriority, number> = { urgent: 0, high: 1, normal: 2, low: 3 }
    if (sortBy === 'priority') list.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    else list.sort((a, b) => (a[sortBy] < b[sortBy] ? -1 : 1))

    return list
  }, [search, filters, sortBy])

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '프로젝트 관리' }]} />

      <PageHeader
        title="프로젝트 관리"
        subtitle={`전체 ${ADMIN_MOCK_PROJECTS.length}건 · 표시 ${filtered.length}건`}
      />

      {/* 검색 + 필터 토글 */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Input
            placeholder="프로젝트명, 고객사, 요청자 검색..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="flex-1"
          />
          <Button
            variant="outline"
            size="sm"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => setShowFilters((v) => !v)}
            className={cn(activeFilterCount > 0 && 'border-primary-400 text-primary-700')}
          >
            필터{activeFilterCount > 0 && ` (${activeFilterCount})`}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" leftIcon={<X className="h-3.5 w-3.5" />} onClick={() => setFilters(EMPTY_FILTERS)}>
              초기화
            </Button>
          )}
        </div>

        {/* 필터 패널 */}
        {showFilters && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <FilterSelect label="상태" value={filters.status} options={ALL_STATUSES} onChange={(v) => setFilter('status', v)} />
            <FilterSelect label="콘텐츠 유형" value={filters.contentType} options={CONTENT_TYPES.map((c) => ({ value: c, label: c }))} onChange={(v) => setFilter('contentType', v)} />
            <FilterSelect label="우선순위" value={filters.priority} options={PRIORITIES} onChange={(v) => setFilter('priority', v)} />
            <FilterSelect label="SLA 상태" value={filters.sla} options={SLA_OPTIONS} onChange={(v) => setFilter('sla', v)} />
            <select
              value={filters.assignee}
              onChange={(e) => setFilter('assignee', e.target.value)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-700 focus:border-primary-400 focus:outline-none"
            >
              <option value="">담당자</option>
              <option value="__unassigned">미배정</option>
              {ASSIGNEES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <div className="ml-auto flex items-center gap-1 text-xs text-slate-500">
              정렬:
              {(['dueDate', 'createdAt', 'priority'] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={cn(
                    'rounded px-2 py-1',
                    sortBy === key ? 'bg-primary-100 text-primary-700 font-medium' : 'hover:bg-slate-200',
                  )}
                >
                  {key === 'dueDate' ? '마감일' : key === 'createdAt' ? '등록일' : '우선순위'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 테이블 */}
      {filtered.length === 0 ? (
        <EmptyState title="프로젝트가 없습니다" description="검색 조건을 변경해 보세요" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs font-medium text-slate-500">
                <th className="px-4 py-3 min-w-[200px]">프로젝트</th>
                <th className="px-4 py-3">상태</th>
                <th className="px-4 py-3">우선순위</th>
                <th className="px-4 py-3">SLA</th>
                <th className="px-4 py-3">마감일</th>
                <th className="px-4 py-3">담당자</th>
                <th className="px-4 py-3">수정</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => navigate(buildRoute.adminProject(p.id))}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 truncate max-w-[240px]">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.orgName} · {p.contentType}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} mode="internal" size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={p.priority} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <SlaStatusBadge status={p.slaStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{p.dueDate}</td>
                  <td className="px-4 py-3">
                    {p.assignee ? (
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700 flex-shrink-0">
                          {p.assigneeInitial}
                        </div>
                        <span className="text-xs text-slate-700">{p.assignee}</span>
                      </div>
                    ) : (
                      <Badge label="미배정" color="amber" size="sm" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.revisionCount}/{p.maxRevisions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

