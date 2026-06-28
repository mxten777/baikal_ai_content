import { useState, useMemo } from 'react'
import { Search, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SUPER_MOCK_STAFF_LIST } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const ROLE_CFG = {
  super_admin: { label: 'Super Admin', color: 'red' as const },
  admin: { label: '어드민', color: 'indigo' as const },
  manager: { label: '매니저', color: 'blue' as const },
  operator: { label: '오퍼레이터', color: 'slate' as const },
}

const ROLE_FILTERS = ['전체', 'Super Admin', '어드민', '매니저', '오퍼레이터'] as const
const ROLE_FILTER_MAP: Record<string, string> = {
  'Super Admin': 'super_admin',
  어드민: 'admin',
  매니저: 'manager',
  오퍼레이터: 'operator',
}

function formatLastLogin(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function SuperStaffPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('전체')

  const filtered = useMemo(() => {
    return SUPER_MOCK_STAFF_LIST.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      const matchRole = roleFilter === '전체' || s.role === ROLE_FILTER_MAP[roleFilter]
      return matchSearch && matchRole
    })
  }, [search, roleFilter])

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: 'Staff 관리' }]} />
      <PageHeader
        title="Staff 관리"
        subtitle={`전체 ${SUPER_MOCK_STAFF_LIST.length}명 · 활성 ${SUPER_MOCK_STAFF_LIST.filter((s) => s.isActive).length}명`}
      />

      {/* 역할별 요약 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(['operator', 'manager', 'admin', 'super_admin'] as const).map((role) => {
          const count = SUPER_MOCK_STAFF_LIST.filter((s) => s.role === role && s.isActive).length
          const cfg = ROLE_CFG[role]
          return (
            <DataCard key={role} title={cfg.label}>
              <span className="text-2xl font-bold text-slate-800">{count}</span>
              <span className="text-sm text-slate-500 ml-1">명</span>
            </DataCard>
          )
        })}
      </div>

      {/* 필터 */}
      <DataCard noPadding>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex-1">
            <Input
              placeholder="이름 또는 이메일 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4 text-slate-400" />}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setRoleFilter(f)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors',
                  roleFilter === f
                    ? 'bg-primary-600 text-white border-primary-600'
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
          <EmptyState icon={Users} title="스태프 없음" description="검색 조건에 맞는 스태프가 없습니다" size="sm" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['스태프', '역할', '진행 중 프로젝트', '마지막 로그인', '가입일', '상태'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((staff) => {
                  const cfg = ROLE_CFG[staff.role]
                  return (
                    <tr key={staff.id} className={cn('hover:bg-slate-50 transition-colors', !staff.isActive && 'opacity-60')}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                            {staff.avatarInitial}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{staff.name}</p>
                            <p className="text-xs text-slate-500">{staff.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={cfg.label} color={cfg.color} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">{staff.activeProjects}건</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{formatLastLogin(staff.lastLogin)}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{staff.joinedAt}</td>
                      <td className="px-4 py-3">
                        <Badge
                          label={staff.isActive ? '활성' : '비활성'}
                          color={staff.isActive ? 'green' : 'slate'}
                          size="sm"
                          dot
                        />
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

