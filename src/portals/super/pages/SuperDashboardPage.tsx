import { Building2, TrendingUp, CalendarDays, AlertOctagon, DollarSign, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { DataCard } from '@/components/ui/DataCard'
import { SubscriptionBadge } from '@/components/ui/StatusBadge'
import { ActivityList, type ActivityItem } from '@/components/ui/ActivityList'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import {
  SUPER_MOCK_STATS,
  SUPER_MOCK_ORGS,
  SUPER_MOCK_PLAN_USAGE,
  SUPER_MOCK_STAFF,
  SUPER_MOCK_ALERTS,
} from '@/mock/super.mock'
import { cn } from '@/lib/cn'

// 플랜별 분포 바 차트
function PlanDistributionBar() {
  const total = SUPER_MOCK_PLAN_USAGE.reduce((sum, p) => sum + p.orgCount, 0)
  return (
    <div className="flex flex-col gap-3">
      {/* 세그먼트 바 */}
      <div className="flex h-3 overflow-hidden rounded-full">
        {SUPER_MOCK_PLAN_USAGE.map((plan) => (
          <div
            key={plan.planName}
            className={cn('transition-all', plan.color)}
            style={{ width: `${(plan.orgCount / total) * 100}%` }}
            title={`${plan.planName}: ${plan.orgCount}개`}
          />
        ))}
      </div>
      {/* 범례 */}
      <div className="flex flex-wrap gap-3">
        {SUPER_MOCK_PLAN_USAGE.map((plan) => (
          <div key={plan.planName} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className={cn('h-2.5 w-2.5 rounded-sm flex-shrink-0', plan.color)} />
            <span>{plan.planName}</span>
            <span className="font-semibold">{plan.orgCount}</span>
          </div>
        ))}
        <span className="ml-auto text-xs text-slate-400">총 {total}개 조직</span>
      </div>
    </div>
  )
}

const alertActivities: ActivityItem[] = SUPER_MOCK_ALERTS.map((a) => ({
  id: a.id,
  title: a.title,
  subtitle: a.body,
  timestamp: a.createdAt,
  dot: (a.type === 'error' ? 'red' : a.type === 'warning' ? 'amber' : 'blue') as ActivityItem['dot'],
}))

export function SuperDashboardPage() {
  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '전체 대시보드' }]} />

      <PageHeader
        title="전체 대시보드"
        subtitle="전체 시스템 현황과 조직 통계를 확인하세요"
      />

      {/* 시스템 알림 배너 */}
      {SUPER_MOCK_ALERTS.filter((a) => a.type === 'warning' || a.type === 'error').length > 0 && (
        <Alert type="warning" title="확인이 필요한 항목이 있습니다">
          {SUPER_MOCK_ALERTS.filter((a) => a.type !== 'info').map((a) => (
            <p key={a.id} className="mt-0.5">· {a.body}</p>
          ))}
        </Alert>
      )}

      {/* KPI 6개 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="전체 조직 수"
          value={SUPER_MOCK_STATS.totalOrgs}
          icon={Building2}
          variant="primary"
        />
        <StatCard
          title="활성 구독"
          value={SUPER_MOCK_STATS.activeSubscriptions}
          icon={TrendingUp}
          variant="success"
          subtitle={`전체 ${SUPER_MOCK_STATS.totalOrgs}개 중`}
        />
        <StatCard
          title="이번 달 요청 수"
          value={SUPER_MOCK_STATS.monthlyRequests}
          icon={CalendarDays}
          trendLabel="+23% MoM"
          trend="up"
        />
        <StatCard
          title="한도 초과 조직"
          value={SUPER_MOCK_STATS.overLimitOrgs}
          icon={AlertOctagon}
          variant={SUPER_MOCK_STATS.overLimitOrgs > 0 ? 'danger' : 'default'}
        />
        <StatCard
          title="월 예상 매출"
          value={`₩${(SUPER_MOCK_STATS.estimatedMonthlyRevenue / 10000).toLocaleString()}만`}
          icon={DollarSign}
          variant="default"
        />
        <StatCard
          title="활성 Staff"
          value={SUPER_MOCK_STATS.staffCount}
          icon={Users}
          variant="default"
        />
      </div>

      {/* 중단 2컬럼 */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* 조직 목록 */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          {/* 플랜별 분포 */}
          <DataCard title="플랜별 사용 현황">
            <PlanDistributionBar />
          </DataCard>

          {/* 조직 목록 */}
          <DataCard
            title="조직 목록"
            subtitle={`${SUPER_MOCK_ORGS.length}개 표시 중`}
            action={<Button variant="ghost" size="sm">전체 보기</Button>}
            noPadding
          >
            <ul className="divide-y divide-slate-50">
              {SUPER_MOCK_ORGS.map((org) => {
                const isOverLimit = org.monthlyRequests > org.requestLimit
                return (
                  <li key={org.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                    {/* 조직 이니셜 */}
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
                      {org.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{org.name}</p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{org.plan}</span>
                        <span className="text-slate-200">·</span>
                        <span>사용자 {org.activeUsers}명</span>
                        <span className="text-slate-200">·</span>
                        <span className={cn(isOverLimit && 'font-semibold text-danger-600')}>
                          {org.monthlyRequests}/{org.requestLimit}건
                          {isOverLimit && ' ⚠'}
                        </span>
                      </div>
                    </div>
                    <SubscriptionBadge status={org.status} size="sm" />
                  </li>
                )
              })}
            </ul>
          </DataCard>
        </div>

        {/* 오른쪽: Staff + 알림 */}
        <div className="flex flex-col gap-4">
          {/* Staff 활동 */}
          <DataCard title="Staff 활동" subtitle="오늘 기준">
            <ul className="flex flex-col gap-2">
              {SUPER_MOCK_STAFF.map((s) => (
                <li key={s.name} className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-secondary-100 text-xs font-semibold text-secondary-700">
                    {s.avatarInitial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700 truncate">{s.name}</span>
                      <span className="text-[11px] text-slate-400 flex-shrink-0">{s.lastActive}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{s.role}</span>
                      <span className="text-slate-200">·</span>
                      <span>진행 {s.activeProjects}건</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </DataCard>

          {/* 시스템 알림 */}
          <DataCard title="시스템 알림">
            <ActivityList
              items={alertActivities}
              maxItems={5}
              emptyMessage="시스템 알림이 없습니다"
            />
          </DataCard>
        </div>
      </div>
    </div>
  )
}
