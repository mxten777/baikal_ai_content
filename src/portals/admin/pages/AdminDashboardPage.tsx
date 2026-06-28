import { InboxIcon, FolderKanban, RotateCcw, PackageCheck, AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { DataCard } from '@/components/ui/DataCard'
import { StatusBadge, SlaStatusBadge, PriorityBadge } from '@/components/ui/StatusBadge'
import { ActivityList, type ActivityItem } from '@/components/ui/ActivityList'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Badge } from '@/components/ui/StatusBadge'
import {
  ADMIN_MOCK_STATS,
  ADMIN_MOCK_PROJECTS,
  ADMIN_MOCK_QUEUE,
  ADMIN_MOCK_ACTIVITIES,
  ADMIN_MOCK_STAFF_LOAD,
} from '@/mock/admin.mock'
import { cn } from '@/lib/cn'

const slaRiskProjects = ADMIN_MOCK_PROJECTS.filter(
  (p) => p.slaStatus === 'OVERDUE' || p.slaStatus === 'DUE_SOON',
)

const activityItems: ActivityItem[] = ADMIN_MOCK_ACTIVITIES.map((a) => ({
  id: a.id,
  title: a.action,
  subtitle: `${a.projectTitle} · ${a.actor}`,
  timestamp: a.timestamp,
  dot: a.actorType === 'staff' ? 'blue' : 'green',
}))

// 작업량 막대 게이지
function LoadBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(Math.round((value / max) * 100), 100)
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn('h-full rounded-full', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-4 text-right text-xs tabular-nums text-slate-500">{value}</span>
    </div>
  )
}

export function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '운영 대시보드' }]} />

      <PageHeader
        title="운영 대시보드"
        subtitle="오늘의 작업 현황과 프로젝트 파이프라인을 확인하세요"
      />

      {/* KPI 5개 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard
          title="오늘 신규 요청"
          value={ADMIN_MOCK_STATS.todayNewRequests}
          icon={InboxIcon}
          variant="primary"
        />
        <StatCard
          title="진행중 프로젝트"
          value={ADMIN_MOCK_STATS.activeProjects}
          icon={FolderKanban}
          variant="default"
        />
        <StatCard
          title="수정 요청 대기"
          value={ADMIN_MOCK_STATS.pendingRevisions}
          icon={RotateCcw}
          variant={ADMIN_MOCK_STATS.pendingRevisions > 0 ? 'warning' : 'default'}
        />
        <StatCard
          title="납품 예정 (오늘)"
          value={ADMIN_MOCK_STATS.dueTodayProjects}
          icon={PackageCheck}
          variant="success"
        />
        <StatCard
          title="SLA 위험 프로젝트"
          value={ADMIN_MOCK_STATS.slaRiskProjects}
          icon={AlertTriangle}
          variant={ADMIN_MOCK_STATS.slaRiskProjects > 0 ? 'danger' : 'default'}
        />
      </div>

      {/* 메인 2컬럼 */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* 프로젝트 목록 */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          {/* SLA 위험 */}
          {slaRiskProjects.length > 0 && (
            <DataCard
              title="SLA 위험 프로젝트"
              subtitle="즉시 확인이 필요합니다"
              noPadding
            >
              <ul className="divide-y divide-slate-50">
                {slaRiskProjects.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.orgName}</p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-2">
                      <PriorityBadge priority={p.priority} size="sm" />
                      <SlaStatusBadge status={p.slaStatus} size="sm" />
                      <span className="text-[11px] text-slate-400">마감 {p.dueDate}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </DataCard>
          )}

          {/* 전체 프로젝트 */}
          <DataCard
            title="프로젝트 파이프라인"
            subtitle={`총 ${ADMIN_MOCK_PROJECTS.length}건`}
            action={<Button variant="ghost" size="sm">전체 보기</Button>}
            noPadding
          >
            <ul className="divide-y divide-slate-50">
              {ADMIN_MOCK_PROJECTS.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{p.title}</p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{p.orgName}</span>
                      <span className="text-slate-200">·</span>
                      <span>{p.contentType}</span>
                    </div>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={p.status} mode="internal" size="sm" />
                    <div className="flex items-center gap-1.5">
                      {p.assignee ? (
                        <span className="text-[11px] text-slate-400">{p.assignee}</span>
                      ) : (
                        <Badge label="미배정" color="amber" size="sm" />
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </DataCard>

          {/* 작업 큐 */}
          <DataCard
            title="신규 작업 큐"
            subtitle={`${ADMIN_MOCK_QUEUE.length}건 대기 중`}
            action={<Button variant="ghost" size="sm">큐 관리</Button>}
            noPadding
          >
            {ADMIN_MOCK_QUEUE.length === 0 ? (
              <EmptyState title="대기 중인 요청이 없습니다" size="sm" className="px-5" />
            ) : (
              <ul className="divide-y divide-slate-50">
                {ADMIN_MOCK_QUEUE.map((q) => (
                  <li key={q.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{q.projectTitle}</p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{q.orgName}</span>
                        <span className="text-slate-200">·</span>
                        <span>{q.contentType}</span>
                        <span className="text-slate-200">·</span>
                        <span>{q.requester}</span>
                      </div>
                    </div>
                    <PriorityBadge priority={q.priority} size="sm" />
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
        </div>

        {/* 오른쪽 컬럼 */}
        <div className="flex flex-col gap-4">
          {/* 최근 활동 */}
          <DataCard
            title="최근 활동"
            action={<Button variant="ghost" size="sm">전체 로그</Button>}
          >
            <ActivityList
              items={activityItems}
              maxItems={6}
              emptyMessage="활동 내역이 없습니다"
            />
          </DataCard>

          {/* 담당자별 작업량 */}
          <DataCard title="담당자별 작업량">
            <ul className="flex flex-col gap-3">
              {ADMIN_MOCK_STAFF_LOAD.map((staff) => (
                <li key={staff.name}>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-[11px] font-semibold text-primary-700">
                      {staff.avatarInitial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-medium text-slate-700 truncate">{staff.name}</span>
                        <span className="flex-shrink-0 text-[11px] text-slate-400">{staff.role}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-8">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>진행중</span>
                    </div>
                    <LoadBar
                      value={staff.activeProjects}
                      max={8}
                      color="bg-primary-400"
                    />
                    <div className="mt-1.5 mb-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>대기</span>
                    </div>
                    <LoadBar
                      value={staff.pendingTasks}
                      max={8}
                      color="bg-amber-400"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </DataCard>
        </div>
      </div>
    </div>
  )
}

