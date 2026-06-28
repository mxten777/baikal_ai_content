import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { StatusBadge, SlaStatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PORTAL_MOCK_PROJECTS } from '@/mock/portal.mock'
import { toClientStatus } from '@/lib/projectStatus'
import { buildRoute, ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'
import type { ProjectStatus } from '@/types/enums'

type FilterTab = 'all' | 'active' | 'review' | 'done'

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행 중' },
  { key: 'review', label: '검토 필요' },
  { key: 'done', label: '완료' },
]

const ACTIVE_STATUSES: ProjectStatus[] = ['DRAFT', 'SUBMITTED', 'PENDING_INFO', 'ACCEPTED', 'PLANNING', 'IN_PRODUCTION', 'INTERNAL_REVIEW']
const REVIEW_STATUSES: ProjectStatus[] = ['CLIENT_REVIEW', 'REVISION_REQUESTED', 'APPROVED']
const DONE_STATUSES: ProjectStatus[] = ['DELIVERED', 'COMPLETED', 'ARCHIVED', 'CANCELLED']

function ClientProgressBar({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4].map((s) => (
        <div
          key={s}
          className={cn(
            'h-1.5 w-6 rounded-full transition-colors',
            s <= step ? 'bg-primary-500' : 'bg-slate-200',
          )}
        />
      ))}
    </div>
  )
}

export function PortalProjectsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [search, setSearch] = useState('')

  const filtered = PORTAL_MOCK_PROJECTS.filter((p) => {
    const matchTab =
      activeTab === 'all' ||
      (activeTab === 'active' && ACTIVE_STATUSES.includes(p.status)) ||
      (activeTab === 'review' && REVIEW_STATUSES.includes(p.status)) ||
      (activeTab === 'done' && DONE_STATUSES.includes(p.status))
    const matchSearch = search === '' || p.title.toLowerCase().includes(search.toLowerCase()) || p.contentType.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const counts = {
    all: PORTAL_MOCK_PROJECTS.length,
    active: PORTAL_MOCK_PROJECTS.filter((p) => ACTIVE_STATUSES.includes(p.status)).length,
    review: PORTAL_MOCK_PROJECTS.filter((p) => REVIEW_STATUSES.includes(p.status)).length,
    done: PORTAL_MOCK_PROJECTS.filter((p) => DONE_STATUSES.includes(p.status)).length,
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '프로젝트' }]} />

      <PageHeader
        title="프로젝트"
        subtitle="요청한 콘텐츠 프로젝트의 진행 상황을 확인하세요"
        actions={
          <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={() => navigate(ROUTES.PORTAL_REQUESTS_NEW)}>
            새 요청
          </Button>
        }
      />

      {/* 필터 탭 + 검색 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {FILTER_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                activeTab === key
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700',
              )}
            >
              {label}
              <span className={cn('ml-1.5 text-xs', activeTab === key ? 'text-primary-600' : 'text-slate-400')}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
        <Input
          placeholder="프로젝트 검색..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          containerClassName="w-full sm:w-64"
        />
      </div>

      {/* 프로젝트 목록 */}
      {filtered.length === 0 ? (
        <EmptyState
          title="프로젝트가 없습니다"
          description={search ? '검색 조건과 일치하는 프로젝트가 없습니다' : '새 요청을 등록하면 여기에 표시됩니다'}
          action={
            <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={() => navigate(ROUTES.PORTAL_REQUESTS_NEW)}>
              새 요청 등록
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {filtered.map((project) => {
              const clientInfo = toClientStatus(project.status)
              return (
                <li
                  key={project.id}
                  onClick={() => navigate(buildRoute.portalProject(project.id))}
                  className="flex cursor-pointer items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  {/* 콘텐츠 타입 아이콘 */}
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50 text-xs font-bold text-primary-600 uppercase">
                    {project.contentType.slice(0, 2)}
                  </div>

                  {/* 제목 + 진행 정보 */}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{project.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xs text-slate-400">{project.contentType}</span>
                      <ClientProgressBar step={clientInfo.step} />
                      <span className="text-xs text-slate-500">{clientInfo.label}</span>
                      <span className="text-xs text-slate-400">수정 {project.revisionCount}/{project.maxRevisions}회</span>
                    </div>
                  </div>

                  {/* 상태 + 마감일 */}
                  <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                    <StatusBadge status={project.status} mode="client" size="sm" />
                    <SlaStatusBadge status={project.slaStatus} size="sm" />
                    <span className="text-[11px] text-slate-400">마감 {project.dueDate}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

