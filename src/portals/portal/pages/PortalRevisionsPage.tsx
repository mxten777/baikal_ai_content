import { useState } from 'react'
import { RotateCcw, CheckCircle2, Clock, Loader2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { PORTAL_MOCK_REVISIONS, type MockRevision } from '@/mock/portal.mock'
import { cn } from '@/lib/cn'

type RevisionFilter = 'all' | 'active' | 'resolved'

const STATUS_CONFIG: Record<MockRevision['status'], { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: '대기 중', color: 'bg-amber-50 text-amber-700', icon: Clock },
  acknowledged: { label: '확인됨', color: 'bg-blue-50 text-blue-700', icon: Clock },
  in_progress: { label: '처리 중', color: 'bg-indigo-50 text-indigo-700', icon: Loader2 },
  resolved: { label: '완료', color: 'bg-green-50 text-green-700', icon: CheckCircle2 },
}

export function PortalRevisionsPage() {
  const [filter, setFilter] = useState<RevisionFilter>('all')

  const filtered = PORTAL_MOCK_REVISIONS.filter((r) => {
    if (filter === 'active') return r.status !== 'resolved'
    if (filter === 'resolved') return r.status === 'resolved'
    return true
  })

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '수정 요청' }]} />

      <PageHeader
        title="수정 요청"
        subtitle="프로젝트별 수정 요청 내역과 처리 현황을 확인하세요"
      />

      {/* 필터 탭 */}
      <div className="flex gap-1 rounded-lg bg-slate-100 p-1 w-fit">
        {([['all', '전체'], ['active', '진행 중'], ['resolved', '완료']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              filter === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="수정 요청이 없습니다"
          description="프로젝트 결과물 검토 후 수정이 필요하면 요청하세요"
          icon={RotateCcw}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((rev) => {
            const cfg = STATUS_CONFIG[rev.status]
            const StatusIcon = cfg.icon
            return (
              <DataCard key={rev.id} noPadding>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', cfg.color)}>
                          <StatusIcon className="h-3 w-3" />
                          {cfg.label}
                        </span>
                        <span className="text-xs text-slate-400">{rev.contentType}</span>
                        <span className="text-xs text-slate-400">수정 {rev.revisionNumber}/{rev.maxRevisions}회</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-slate-800">{rev.projectTitle}</p>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{rev.description}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                    <span>요청일: {new Date(rev.createdAt).toLocaleDateString('ko-KR')}</span>
                    {rev.resolvedAt && (
                      <span>완료일: {new Date(rev.resolvedAt).toLocaleDateString('ko-KR')}</span>
                    )}
                  </div>
                </div>
              </DataCard>
            )
          })}
        </div>
      )}
    </div>
  )
}

