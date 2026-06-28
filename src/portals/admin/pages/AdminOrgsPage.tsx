import { useState } from 'react'
import { Search, AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Input } from '@/components/ui/Input'
import { Badge, SubscriptionBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ADMIN_MOCK_ORGS } from '@/mock/admin.mock'
import { cn } from '@/lib/cn'

const PLAN_COLOR: Record<string, string> = {
  slate: 'bg-slate-100 text-slate-700',
  blue: 'bg-blue-50 text-blue-700',
  purple: 'bg-purple-50 text-purple-700',
}

function UsageBar({ used, limit }: { used: number; limit: number }) {
  const pct = limit > 0 ? Math.min(Math.round((used / limit) * 100), 100) : 0
  const isOver = pct >= 100
  const isSoon = pct >= 80
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn('h-full rounded-full transition-all', isOver ? 'bg-red-500' : isSoon ? 'bg-amber-400' : 'bg-primary-400')}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-slate-500">{used}/{limit}</span>
    </div>
  )
}

export function AdminOrgsPage() {
  const [search, setSearch] = useState('')

  const filtered = ADMIN_MOCK_ORGS.filter((o) =>
    !search || o.name.toLowerCase().includes(search.toLowerCase()) || (o.accountManager ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '고객사 관리' }]} />

      <PageHeader
        title="고객사 관리"
        subtitle={`전체 ${ADMIN_MOCK_ORGS.length}개 고객사`}
      />

      <Input
        placeholder="고객사명, 담당자 검색..."
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        containerClassName="max-w-sm"
      />

      {filtered.length === 0 ? (
        <EmptyState title="고객사가 없습니다" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs font-medium text-slate-500">
                <th className="px-4 py-3 min-w-[180px]">고객사</th>
                <th className="px-4 py-3">플랜</th>
                <th className="px-4 py-3">구독 상태</th>
                <th className="px-4 py-3">진행 프로젝트</th>
                <th className="px-4 py-3">이번 달 사용량</th>
                <th className="px-4 py-3">사용자</th>
                <th className="px-4 py-3">담당 매니저</th>
                <th className="px-4 py-3">최근 요청</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((org) => (
                <tr
                  key={org.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {org.slaRisk && <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-red-500" />}
                      <span className="font-medium text-slate-800">{org.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-block rounded-full px-2 py-0.5 text-xs font-medium', PLAN_COLOR[org.planColor] ?? 'bg-slate-100 text-slate-700')}>
                      {org.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <SubscriptionBadge status={org.subscriptionStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-sm font-semibold', org.activeProjects > 0 ? 'text-primary-600' : 'text-slate-400')}>
                      {org.activeProjects}건
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <UsageBar used={org.monthlyUsed} limit={org.monthlyLimit} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{org.totalUsers}명</td>
                  <td className="px-4 py-3">
                    {org.accountManager ? (
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700">
                          {org.accountManager.slice(0, 1)}
                        </div>
                        <span className="text-xs">{org.accountManager}</span>
                      </div>
                    ) : (
                      <Badge label="미배정" color="amber" size="sm" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {org.lastRequestAt ? new Date(org.lastRequestAt).toLocaleDateString('ko-KR') : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

