import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { SUPER_MOCK_USAGE } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const PLAN_COLOR: Record<string, string> = {
  Starter: 'bg-slate-100 text-slate-700',
  Business: 'bg-primary-100 text-primary-700',
  Enterprise: 'bg-secondary-100 text-secondary-700',
}

function ProgressBar({ used, limit, color }: { used: number; limit: number; color?: string }) {
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0
  const isOver = used > limit
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className={cn(isOver ? 'text-red-600 font-semibold' : 'text-slate-600')}>
          {used}{color === 'storage' ? 'GB' : '건'} / {limit >= 9999 ? '무제한' : `${limit}${color === 'storage' ? 'GB' : '건'}`}
        </span>
        <span className={cn('font-medium', isOver ? 'text-red-600' : pct >= 80 ? 'text-amber-600' : 'text-slate-400')}>
          {pct.toFixed(0)}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div
          className={cn('h-2 rounded-full transition-all', isOver ? 'bg-red-500' : pct >= 80 ? 'bg-amber-400' : 'bg-primary-500')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function SuperUsagePage() {
  const period = SUPER_MOCK_USAGE[0]?.period ?? '-'

  const totals = SUPER_MOCK_USAGE.reduce(
    (acc, org) => {
      acc.requests += org.requestsUsed
      acc.storage += org.storageUsedGB
      acc.users += org.activeUsers
      return acc
    },
    { requests: 0, storage: 0, users: 0 },
  )

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '사용량 관리' }]} />
      <PageHeader
        title="사용량 관리"
        subtitle={`${period} 기준 조직별 사용량`}
      />

      {/* 전체 요약 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: '이번 달 전체 요청', value: totals.requests, unit: '건' },
          { label: '전체 스토리지 사용', value: `${totals.storage.toFixed(1)}`, unit: 'GB' },
          { label: '전체 활성 사용자', value: totals.users, unit: '명' },
        ].map(({ label, value, unit }) => (
          <DataCard key={label} title={label}>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-slate-800">{value}</span>
              <span className="text-sm text-slate-500 mb-0.5">{unit}</span>
            </div>
          </DataCard>
        ))}
      </div>

      {/* 조직별 사용량 */}
      <div className="flex flex-col gap-4">
        {SUPER_MOCK_USAGE.map((org) => {
          const overLimit = org.requestsUsed > org.requestLimit
          return (
            <DataCard key={org.orgId}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <p className="font-semibold text-slate-800">{org.orgName}</p>
                  <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', PLAN_COLOR[org.plan] ?? 'bg-slate-100 text-slate-700')}>
                    {org.plan}
                  </span>
                  {overLimit && (
                    <span className="text-xs text-red-600 font-semibold bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                      한도 초과
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">{org.period}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500 mb-2">월 요청</p>
                  <ProgressBar used={org.requestsUsed} limit={org.requestLimit} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-2">스토리지</p>
                  <ProgressBar used={org.storageUsedGB} limit={org.storageLimit} color="storage" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-2">사용자</p>
                  <ProgressBar
                    used={org.activeUsers}
                    limit={org.maxUsers >= 9999 ? org.activeUsers + 10 : org.maxUsers}
                  />
                </div>
              </div>
            </DataCard>
          )
        })}
      </div>
    </div>
  )
}

