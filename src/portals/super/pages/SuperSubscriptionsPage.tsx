import { useState, useMemo } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SUPER_MOCK_SUBSCRIPTIONS } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const STATUS_CFG = {
  active: { label: '활성', color: 'green' as const },
  suspended: { label: '정지', color: 'red' as const },
  expired: { label: '만료', color: 'amber' as const },
  trial: { label: '체험', color: 'blue' as const },
}

const PLAN_COLOR: Record<string, string> = {
  Starter: 'bg-slate-100 text-slate-700',
  Business: 'bg-primary-100 text-primary-700',
  Enterprise: 'bg-secondary-100 text-secondary-700',
}

const STATUS_FILTERS = ['전체', '활성', '정지', '만료', '체험'] as const
const STATUS_FILTER_MAP: Record<string, string> = {
  활성: 'active', 정지: 'suspended', 만료: 'expired', 체험: 'trial',
}

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function SuperSubscriptionsPage() {
  const [statusFilter, setStatusFilter] = useState('전체')

  const filtered = useMemo(() => {
    return SUPER_MOCK_SUBSCRIPTIONS.filter((s) =>
      statusFilter === '전체' || s.status === STATUS_FILTER_MAP[statusFilter],
    )
  }, [statusFilter])

  const stats = useMemo(() => ({
    active: SUPER_MOCK_SUBSCRIPTIONS.filter((s) => s.status === 'active').length,
    suspended: SUPER_MOCK_SUBSCRIPTIONS.filter((s) => s.status === 'suspended').length,
    expired: SUPER_MOCK_SUBSCRIPTIONS.filter((s) => s.status === 'expired').length,
    expiringSoon: SUPER_MOCK_SUBSCRIPTIONS.filter((s) => s.status === 'active' && daysUntil(s.expiresAt) <= 30).length,
  }), [])

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '구독 관리' }]} />
      <PageHeader title="구독 관리" subtitle="조직별 구독 현황을 관리합니다" />

      {/* 요약 카드 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: '활성 구독', value: stats.active, color: 'text-green-600' },
          { label: '정지 구독', value: stats.suspended, color: 'text-red-600' },
          { label: '만료', value: stats.expired, color: 'text-amber-600' },
          { label: '30일 내 만료', value: stats.expiringSoon, color: 'text-orange-600' },
        ].map(({ label, value, color }) => (
          <DataCard key={label} title={label}>
            <span className={cn('text-2xl font-bold', color)}>{value}</span>
          </DataCard>
        ))}
      </div>

      {/* 필터 */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={cn(
              'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
              statusFilter === f
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 테이블 */}
      <DataCard noPadding>
        {filtered.length === 0 ? (
          <EmptyState title="구독 없음" description="조건에 맞는 구독이 없습니다" size="sm" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['조직', '요금제', '상태', '결제 방식', '금액', '시작일', '만료일', '비고'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((sub) => {
                  const days = daysUntil(sub.expiresAt)
                  const expiringSoon = sub.status === 'active' && days <= 30
                  const cfg = STATUS_CFG[sub.status]
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-semibold text-slate-800">{sub.orgName}</td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', PLAN_COLOR[sub.plan] ?? 'bg-slate-100 text-slate-700')}>
                          {sub.plan}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={cfg.label} color={cfg.color} size="sm" dot />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{sub.billingCycle === 'annual' ? '연간' : '월간'}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 tabular-nums">
                        ₩{sub.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">{sub.startedAt}</td>
                      <td className="px-4 py-3">
                        <span className={cn('text-sm', expiringSoon ? 'text-orange-600 font-semibold' : 'text-slate-500')}>
                          {sub.expiresAt}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {sub.customRequestLimit ? `커스텀 한도: ${sub.customRequestLimit}` : ''}
                        {expiringSoon ? `D-${days}` : ''}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </DataCard>
    </div>
  )
}

