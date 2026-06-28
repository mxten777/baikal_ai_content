import { useState, useMemo } from 'react'
import { ClipboardList } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SUPER_MOCK_ACTIVITY_LOGS, type SuperActivityAction } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const ACTION_CFG: Record<SuperActivityAction, { label: string; color: 'green' | 'red' | 'amber' | 'blue' | 'indigo' | 'slate' }> = {
  'org.created': { label: '조직 생성', color: 'green' },
  'org.suspended': { label: '조직 정지', color: 'red' },
  'org.unsuspended': { label: '조직 복원', color: 'green' },
  'subscription.created': { label: '구독 생성', color: 'blue' },
  'subscription.cancelled': { label: '구독 해지', color: 'amber' },
  'staff.invited': { label: 'Staff 초대', color: 'indigo' },
  'staff.removed': { label: 'Staff 제거', color: 'red' },
  'plan.updated': { label: '요금제 변경', color: 'amber' },
  'project.assigned': { label: '프로젝트 배정', color: 'blue' },
  'user.login': { label: '로그인', color: 'slate' },
}

const ROLE_CFG: Record<string, { label: string; color: 'red' | 'indigo' | 'blue' | 'slate' }> = {
  super_admin: { label: 'Super Admin', color: 'red' },
  admin: { label: '어드민', color: 'indigo' },
  manager: { label: '매니저', color: 'blue' },
  operator: { label: '오퍼레이터', color: 'slate' },
}

const ALL_ACTIONS = ['전체', ...Object.keys(ACTION_CFG).slice(0, 6)] as const

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function SuperActivityLogsPage() {
  const [actionFilter, setActionFilter] = useState('전체')

  const filtered = useMemo(() => {
    if (actionFilter === '전체') return SUPER_MOCK_ACTIVITY_LOGS
    return SUPER_MOCK_ACTIVITY_LOGS.filter((log) => log.action === actionFilter)
  }, [actionFilter])

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '감사 로그' }]} />
      <PageHeader title="감사 로그" subtitle="시스템 내 주요 작업 이력" />

      {/* 액션 필터 */}
      <div className="flex gap-2 flex-wrap">
        {ALL_ACTIONS.map((a) => {
          const label = a === '전체' ? '전체' : ACTION_CFG[a as SuperActivityAction]?.label ?? a
          return (
            <button
              key={a}
              onClick={() => setActionFilter(a)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
                actionFilter === a
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* 로그 테이블 */}
      <DataCard noPadding>
        {filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="로그 없음" description="해당 조건의 로그가 없습니다" size="sm" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['시각', '액션', '작업자', '역할', '대상', '비고'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((log) => {
                  const actionCfg = ACTION_CFG[log.action]
                  const roleCfg = ROLE_CFG[log.actorRole] ?? { label: log.actorRole, color: 'slate' as const }
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Badge label={actionCfg.label} color={actionCfg.color} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800">{log.actor}</td>
                      <td className="px-4 py-3">
                        <Badge label={roleCfg.label} color={roleCfg.color} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">{log.target}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{log.detail ?? '-'}</td>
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

