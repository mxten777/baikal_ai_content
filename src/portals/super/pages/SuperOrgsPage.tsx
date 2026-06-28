import { useState, useMemo } from 'react'
import { AlertTriangle, Search, Building2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SUPER_MOCK_ORGS_EXTENDED } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const PLAN_COLOR: Record<string, string> = {
  Starter: 'bg-slate-100 text-slate-700',
  Business: 'bg-primary-100 text-primary-700',
  Enterprise: 'bg-secondary-100 text-secondary-700',
}

const STATUS_CFG = {
  active: { label: '활성', color: 'green' as const },
  suspended: { label: '정지', color: 'red' as const },
  expired: { label: '만료', color: 'amber' as const },
}

const PLAN_FILTERS = ['전체', 'Starter', 'Business', 'Enterprise']
const STATUS_FILTERS = ['전체', '활성', '정지', '만료']
const STATUS_KEY: Record<string, string> = { 활성: 'active', 정지: 'suspended', 만료: 'expired' }

function UsageBar({ used, limit }: { used: number; limit: number }) {
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0
  const isOver = used > limit
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 rounded-full bg-slate-100">
        <div
          className={cn('h-1.5 rounded-full transition-all', isOver ? 'bg-red-500' : pct >= 80 ? 'bg-amber-400' : 'bg-primary-500')}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={cn('text-xs tabular-nums w-16 text-right', isOver ? 'text-red-600 font-semibold' : 'text-slate-600')}>
        {used}/{limit}
      </span>
    </div>
  )
}

export function SuperOrgsPage() {
  const [search, setSearch] = useState('')
  const [planFilter, setPlanFilter] = useState('전체')
  const [statusFilter, setStatusFilter] = useState('전체')

  const filtered = useMemo(() => {
    return SUPER_MOCK_ORGS_EXTENDED.filter((org) => {
      const matchSearch = org.name.toLowerCase().includes(search.toLowerCase())
      const matchPlan = planFilter === '전체' || org.plan === planFilter
      const matchStatus = statusFilter === '전체' || org.status === STATUS_KEY[statusFilter]
      return matchSearch && matchPlan && matchStatus
    })
  }, [search, planFilter, statusFilter])

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '조직 관리' }]} />
      <PageHeader
        title="조직 관리"
        subtitle={`전체 ${SUPER_MOCK_ORGS_EXTENDED.length}개 조직`}
      />

      {/* 필터 */}
      <DataCard noPadding>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex-1">
            <Input
              placeholder="조직명 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4 text-slate-400" />}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {PLAN_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setPlanFilter(f)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
                  planFilter === f
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
                  statusFilter === f
                    ? 'bg-secondary-600 text-white border-secondary-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </DataCard>

      {/* 테이블 */}
      <DataCard noPadding>
        {filtered.length === 0 ? (
          <EmptyState icon={Building2} title="조직 없음" description="검색 조건에 맞는 조직이 없습니다" size="sm" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['조직명', '요금제', '상태', '요청 사용량', '스토리지', '사용자', '어카운트 매니저', '가입일'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((org) => {
                  const slaRisk = org.monthlyRequests > org.requestLimit
                  const cfg = STATUS_CFG[org.status]
                  return (
                    <tr key={org.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-800">{org.name}</span>
                          {slaRisk && (
                            <AlertTriangle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" aria-label="한도 초과" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', PLAN_COLOR[org.plan] ?? 'bg-slate-100 text-slate-700')}>
                          {org.plan}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={cfg.label} color={cfg.color} size="sm" dot />
                      </td>
                      <td className="px-4 py-3">
                        <UsageBar used={org.monthlyRequests} limit={org.requestLimit} />
                      </td>
                      <td className="px-4 py-3">
                        <UsageBar used={org.storageUsedGB ?? 0} limit={org.storageLimit ?? 50} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">{org.activeUsers}명</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{org.accountManager ?? '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{org.joinedAt}</td>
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

