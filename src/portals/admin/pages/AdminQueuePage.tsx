import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, AlertTriangle, CheckCircle2, RotateCcw, PackageCheck, type LucideIcon } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { StatusBadge, SlaStatusBadge, PriorityBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { buildRoute } from '@/constants/routes'
import { ADMIN_MOCK_PROJECTS } from '@/mock/admin.mock'
import type { AdminMockProject } from '@/mock/admin.mock'
import type { ProjectStatus } from '@/types/enums'
import { cn } from '@/lib/cn'

type QueueTab = 'new' | 'active' | 'revision' | 'delivery' | 'sla'

const NEW_STATUSES: ProjectStatus[] = ['SUBMITTED', 'PENDING_INFO']
const ACTIVE_STATUSES: ProjectStatus[] = ['ACCEPTED', 'PLANNING', 'IN_PRODUCTION', 'INTERNAL_REVIEW']
const REVISION_STATUSES: ProjectStatus[] = ['REVISION_REQUESTED']
const DELIVERY_STATUSES: ProjectStatus[] = ['CLIENT_REVIEW', 'APPROVED']

interface Tab {
  key: QueueTab
  label: string
  icon: LucideIcon
  accent: string
  filter: (p: AdminMockProject) => boolean
}

const TABS: Tab[] = [
  {
    key: 'new',
    label: '신규 요청',
    icon: Clock,
    accent: 'text-blue-600',
    filter: (p) => NEW_STATUSES.includes(p.status),
  },
  {
    key: 'active',
    label: '진행중',
    icon: CheckCircle2,
    accent: 'text-indigo-600',
    filter: (p) => ACTIVE_STATUSES.includes(p.status),
  },
  {
    key: 'revision',
    label: '수정 요청',
    icon: RotateCcw,
    accent: 'text-amber-600',
    filter: (p) => REVISION_STATUSES.includes(p.status),
  },
  {
    key: 'delivery',
    label: '납품 예정',
    icon: PackageCheck,
    accent: 'text-green-600',
    filter: (p) => DELIVERY_STATUSES.includes(p.status),
  },
  {
    key: 'sla',
    label: 'SLA 위험',
    icon: AlertTriangle,
    accent: 'text-red-600',
    filter: (p) => p.slaStatus === 'OVERDUE' || p.slaStatus === 'DUE_SOON',
  },
]

function timeSince(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  if (h > 24) return `${Math.floor(h / 24)}일 전`
  if (h > 0) return `${h}시간 전`
  return `${m}분 전`
}

function QueueCard({ project, onClick }: { project: AdminMockProject; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-primary-200 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">{project.title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{project.orgName}</span>
            <span className="text-slate-300">·</span>
            <span>{project.contentType}</span>
            <span className="text-slate-300">·</span>
            <span>요청: {project.requester}</span>
          </div>
        </div>
        <PriorityBadge priority={project.priority} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={project.status} mode="internal" size="sm" />
        <SlaStatusBadge status={project.slaStatus} size="sm" />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          {project.assignee ? (
            <div className="flex items-center gap-1.5">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700">
                {project.assigneeInitial}
              </div>
              <span>{project.assignee}</span>
            </div>
          ) : (
            <span className="text-amber-500">미배정</span>
          )}
          <span>수정 {project.revisionCount}/{project.maxRevisions}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>마감 {project.dueDate}</span>
          <span>{timeSince(project.createdAt)}</span>
        </div>
      </div>
    </div>
  )
}

export function AdminQueuePage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<QueueTab>('new')

  const currentTab = TABS.find((t) => t.key === activeTab)!
  const items = ADMIN_MOCK_PROJECTS.filter(currentTab.filter)

  const counts = Object.fromEntries(TABS.map((t) => [t.key, ADMIN_MOCK_PROJECTS.filter(t.filter).length]))

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '작업 큐' }]} />

      <PageHeader
        title="작업 큐"
        subtitle="카테고리별 프로젝트 현황을 확인하고 우선순위를 파악하세요"
      />

      {/* 탭 */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          const count = counts[tab.key] as number
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'border-primary-300 bg-primary-50 text-primary-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
              )}
            >
              <Icon className={cn('h-4 w-4', isActive ? tab.accent : 'text-slate-400')} />
              {tab.label}
              <span
                className={cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold',
                  isActive ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-500',
                  tab.key === 'sla' && count > 0 && !isActive && 'bg-red-100 text-red-600',
                  tab.key === 'revision' && count > 0 && !isActive && 'bg-amber-100 text-amber-600',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* 카드 그리드 */}
      {items.length === 0 ? (
        <EmptyState
          title="해당 카테고리에 항목이 없습니다"
          icon={currentTab.icon}
          description="모든 작업이 처리된 상태입니다"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {items.map((project) => (
            <QueueCard
              key={project.id}
              project={project}
              onClick={() => navigate(buildRoute.adminProject(project.id))}
            />
          ))}
        </div>
      )}
    </div>
  )
}

