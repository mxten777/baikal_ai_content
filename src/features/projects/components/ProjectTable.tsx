import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { buildRoute } from '@/constants/routes'
import { StatusBadge, SlaStatusBadge } from '@/components/ui/StatusBadge'
import { toClientStatusLabel } from '@/lib/projectStatus'
import { getContentTypeName } from '@/lib/queryKeys'
import type { ProjectListItem } from '@/types/api'

interface ProjectTableProps {
  projects: ProjectListItem[]
  mode: 'client' | 'admin'
  className?: string
}

export function ProjectTable({ projects, mode, className }: ProjectTableProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="min-w-full divide-y divide-slate-100">
        <thead>
          <tr className="bg-slate-50">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              프로젝트
            </th>
            {mode === 'admin' && (
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                조직
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              상태
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              SLA
            </th>
            {mode === 'admin' && (
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                담당자
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              마감일
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 bg-white">
          {projects.map((p) => {
            const to = mode === 'client'
              ? buildRoute.portalProject(p.id)
              : buildRoute.adminProject(p.id)
            const ctName = p.content_type?.type_name ?? getContentTypeName(p.content_type_id).ko
            const dueDate = p.promised_delivery_date ?? p.requested_due_date

            return (
              <tr key={p.id} className="group hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <Link to={to} className="block">
                    <p className="text-sm font-medium text-slate-800 group-hover:text-primary-700 truncate max-w-[240px]">
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-400">{ctName}</p>
                  </Link>
                </td>
                {mode === 'admin' && (
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600">{p.organization?.name ?? ''}</span>
                  </td>
                )}
                <td className="px-4 py-3">
                  {mode === 'client' ? (
                    <span className="text-sm text-slate-700">{toClientStatusLabel(p.status)}</span>
                  ) : (
                    <StatusBadge status={p.status} mode="internal" size="sm" />
                  )}
                </td>
                <td className="px-4 py-3">
                  <SlaStatusBadge status={p.sla_status} size="sm" />
                </td>
                {mode === 'admin' && (
                  <td className="px-4 py-3">
                    {p.primary_assignee ? (
                      <div className="flex items-center gap-1.5">
                        <div className="h-6 w-6 rounded-full bg-primary-100 flex items-center justify-center text-[10px] font-semibold text-primary-700">
                          {p.primary_assignee.full_name.charAt(0)}
                        </div>
                        <span className="text-sm text-slate-600">{p.primary_assignee.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">미배정</span>
                    )}
                  </td>
                )}
                <td className="px-4 py-3">
                  <span className="text-sm text-slate-500">{dueDate ?? '—'}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
