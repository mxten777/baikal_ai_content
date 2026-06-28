import { FolderKanban, RotateCcw, CalendarDays, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { DataCard } from '@/components/ui/DataCard'
import { SlaStatusBadge } from '@/components/ui/StatusBadge'
import { ActivityList, type ActivityItem } from '@/components/ui/ActivityList'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import {
  PORTAL_MOCK_STATS,
  PORTAL_MOCK_PROJECTS,
  PORTAL_MOCK_NOTIFICATIONS,
  PORTAL_MOCK_DELIVERABLES,
} from '@/mock/portal.mock'
import { toClientStatusLabel } from '@/lib/projectStatus'
import { cn } from '@/lib/cn'

// 고객용 4단계 진행바
function ClientProgressSteps({ statusLabel }: { statusLabel: string }) {
  const steps = ['요청 접수', '제작 진행', '검토 및 수정', '완료']
  const stepIndex = steps.indexOf(statusLabel)
  return (
    <div className="flex items-center gap-0.5">
      {steps.map((step, i) => (
        <div
          key={step}
          className={cn(
            'h-1.5 w-5 rounded-full transition-colors',
            i <= stepIndex ? 'bg-primary-500' : 'bg-slate-200',
          )}
          title={step}
        />
      ))}
    </div>
  )
}

export function PortalDashboardPage() {
  const unreadCount = PORTAL_MOCK_NOTIFICATIONS.filter((n) => !n.read).length
  const activeProjects = PORTAL_MOCK_PROJECTS.filter(
    (p) => !['DELIVERED', 'COMPLETED', 'ARCHIVED', 'CANCELLED'].includes(p.status),
  )

  const notifActivities: ActivityItem[] = PORTAL_MOCK_NOTIFICATIONS.map((n) => ({
    id: n.id,
    title: n.title,
    subtitle: n.body,
    timestamp: n.createdAt,
    dot: (n.type === 'success' ? 'green' : n.type === 'warning' ? 'amber' : n.type === 'error' ? 'red' : 'blue') as ActivityItem['dot'],
  }))

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '대시보드' }]} />

      <PageHeader
        title="대시보드"
        subtitle="진행 중인 프로젝트와 최근 활동을 확인하세요"
      />

      {/* KPI 카드 4개 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          title="진행중 프로젝트"
          value={PORTAL_MOCK_STATS.activeProjects}
          icon={FolderKanban}
          variant="primary"
          subtitle="이번 달"
        />
        <StatCard
          title="검토 필요"
          value={PORTAL_MOCK_STATS.pendingReview}
          icon={RotateCcw}
          variant={PORTAL_MOCK_STATS.pendingReview > 0 ? 'warning' : 'default'}
          subtitle="응답 대기 중"
        />
        <StatCard
          title="이번 달 요청 수"
          value={PORTAL_MOCK_STATS.monthlyRequests}
          icon={CalendarDays}
          trendLabel="+2 지난달 대비"
          trend="up"
        />
        <StatCard
          title="남은 수정 가능 횟수"
          value={PORTAL_MOCK_STATS.remainingRevisions}
          icon={RefreshCw}
          variant={PORTAL_MOCK_STATS.remainingRevisions < 5 ? 'warning' : 'success'}
          subtitle="이번 달 잔여"
        />
      </div>

      {/* 중간 2컬럼 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* 최근 프로젝트 */}
        <div className="lg:col-span-3">
          <DataCard
            title="최근 프로젝트"
            subtitle={`진행 중 ${activeProjects.length}건`}
            action={
              <Button variant="ghost" size="sm">전체 보기</Button>
            }
            noPadding
          >
            {PORTAL_MOCK_PROJECTS.length === 0 ? (
              <EmptyState
                title="프로젝트가 없습니다"
                description="새 요청을 등록하면 여기에 표시됩니다"
                size="sm"
                className="px-5"
              />
            ) : (
              <ul className="divide-y divide-slate-50">
                {PORTAL_MOCK_PROJECTS.map((project) => {
                  const clientLabel = toClientStatusLabel(project.status)
                  return (
                    <li key={project.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{project.title}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-xs text-slate-400">{project.contentType}</span>
                          <span className="text-slate-200" aria-hidden="true">·</span>
                          <ClientProgressSteps statusLabel={clientLabel} />
                          <span className="text-xs text-slate-500">{clientLabel}</span>
                        </div>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-1">
                        <SlaStatusBadge status={project.slaStatus} size="sm" />
                        <span className="text-[11px] text-slate-400">마감 {project.dueDate}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </DataCard>
        </div>

        {/* 알림 */}
        <div className="lg:col-span-2">
          <DataCard
            title="알림"
            subtitle={unreadCount > 0 ? `미읽음 ${unreadCount}건` : '모두 읽음'}
            action={
              <Button variant="ghost" size="sm">전체 보기</Button>
            }
          >
            <ActivityList
              items={notifActivities}
              maxItems={5}
              emptyMessage="새로운 알림이 없습니다"
            />
          </DataCard>
        </div>
      </div>

      {/* 최근 납품 파일 */}
      <DataCard
        title="최근 납품 파일"
        action={
          <Button variant="ghost" size="sm">납품함 보기</Button>
        }
        noPadding
      >
        {PORTAL_MOCK_DELIVERABLES.length === 0 ? (
          <EmptyState
            title="납품된 파일이 없습니다"
            size="sm"
            className="px-5"
          />
        ) : (
          <ul className="divide-y divide-slate-50">
            {PORTAL_MOCK_DELIVERABLES.map((d) => (
              <li key={d.id} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition-colors">
                <div
                  className={cn(
                    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-[10px] font-bold uppercase',
                    d.fileType === 'music' ? 'bg-purple-50 text-purple-600' :
                    d.fileType === 'voice' ? 'bg-blue-50 text-blue-600' :
                    d.fileType === 'script' ? 'bg-green-50 text-green-600' :
                    'bg-amber-50 text-amber-600',
                  )}
                  aria-hidden="true"
                >
                  {d.fileType === 'music' ? 'MP3' : d.fileType === 'voice' ? 'WAV' : d.fileType === 'script' ? 'DOC' : 'VID'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{d.fileName}</p>
                  <p className="text-xs text-slate-500">{d.projectTitle}</p>
                </div>
                <div className="flex flex-shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-slate-500">{d.fileSize}</span>
                  <span className="text-[11px] text-slate-400">{d.deliveredAt}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DataCard>
    </div>
  )
}
