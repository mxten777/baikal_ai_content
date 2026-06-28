import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ADMIN_MOCK_REVISIONS, type AdminMockRevision } from '@/mock/admin.mock'
import { cn } from '@/lib/cn'

type RevFilter = 'all' | 'pending' | 'in_progress' | 'resolved'

const STATUS_CFG: Record<AdminMockRevision['status'], { label: string; color: 'amber' | 'blue' | 'indigo' | 'green' }> = {
  pending: { label: '대기 중', color: 'amber' },
  acknowledged: { label: '확인됨', color: 'blue' },
  in_progress: { label: '처리 중', color: 'indigo' },
  resolved: { label: '완료', color: 'green' },
}

export function AdminRevisionsPage() {
  const [filter, setFilter] = useState<RevFilter>('all')

  const filtered = ADMIN_MOCK_REVISIONS.filter((r) => {
    if (filter === 'pending') return r.status === 'pending' || r.status === 'acknowledged'
    if (filter === 'in_progress') return r.status === 'in_progress'
    if (filter === 'resolved') return r.status === 'resolved'
    return true
  })

  const counts = {
    all: ADMIN_MOCK_REVISIONS.length,
    pending: ADMIN_MOCK_REVISIONS.filter((r) => r.status === 'pending' || r.status === 'acknowledged').length,
    in_progress: ADMIN_MOCK_REVISIONS.filter((r) => r.status === 'in_progress').length,
    resolved: ADMIN_MOCK_REVISIONS.filter((r) => r.status === 'resolved').length,
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '수정 요청 관리' }]} />

      <PageHeader
        title="수정 요청 관리"
        subtitle={`전체 ${ADMIN_MOCK_REVISIONS.length}건 · 처리 필요 ${counts.pending + counts.in_progress}건`}
      />

      <div className="flex gap-1 rounded-lg bg-slate-100 p-1 w-fit">
        {([['all', '전체'], ['pending', '대기/확인'], ['in_progress', '처리 중'], ['resolved', '완료']] as [RevFilter, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              filter === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {label}
            <span className={cn('ml-1.5 text-xs', filter === key ? 'text-primary-600' : 'text-slate-400')}>
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="수정 요청이 없습니다" icon={RotateCcw} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs font-medium text-slate-500">
                <th className="px-4 py-3 min-w-[180px]">프로젝트</th>
                <th className="px-4 py-3">고객사</th>
                <th className="px-4 py-3">수정 #</th>
                <th className="px-4 py-3">상태</th>
                <th className="px-4 py-3 min-w-[200px]">요청 내용</th>
                <th className="px-4 py-3">요청자</th>
                <th className="px-4 py-3">담당자</th>
                <th className="px-4 py-3">요청일</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((rev) => {
                const cfg = STATUS_CFG[rev.status]
                return (
                  <tr key={rev.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 truncate max-w-[200px]">{rev.projectTitle}</p>
                      <p className="text-xs text-slate-500">{rev.contentType}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{rev.orgName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{rev.revisionNumber}/{rev.maxRevisions}회</td>
                    <td className="px-4 py-3">
                      <Badge label={cfg.label} color={cfg.color} size="sm" dot />
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[240px] text-xs text-slate-700 leading-relaxed line-clamp-2">{rev.description}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{rev.requester}</td>
                    <td className="px-4 py-3">
                      {rev.assignee ? (
                        <div className="flex items-center gap-1.5">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-semibold text-primary-700">
                            {rev.assignee.slice(0, 1)}
                          </div>
                          <span className="text-xs">{rev.assignee}</span>
                        </div>
                      ) : (
                        <Badge label="미배정" color="amber" size="sm" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(rev.createdAt).toLocaleDateString('ko-KR')}
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" disabled title="차후 구현 예정">
                        처리
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

