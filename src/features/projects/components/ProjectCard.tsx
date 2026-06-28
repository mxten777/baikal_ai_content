import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { buildRoute } from '@/constants/routes'
import { SlaStatusBadge, PriorityBadge } from '@/components/ui/StatusBadge'
import { ClientStatusStepper } from './ClientStatusStepper'
import { getContentTypeName } from '@/lib/queryKeys'
import type { ProjectListItem } from '@/types/api'

interface ProjectCardProps {
  project: ProjectListItem
  mode: 'client' | 'admin'
  className?: string
}

function ContentTypeIcon({ code, className }: { code: string; className?: string }) {
  const ICONS: Record<string, string> = {
    'ai-music': '🎵',
    'ai-voice': '🎙️',
    'ai-script': '📝',
    'ai-video': '🎬',
    'ai-image': '🖼️',
  }
  return <span className={className} aria-hidden="true">{ICONS[code] ?? '📦'}</span>
}

export function ProjectCard({ project, mode, className }: ProjectCardProps) {
  const to = mode === 'client'
    ? buildRoute.portalProject(project.id)
    : buildRoute.adminProject(project.id)

  const ctName = project.content_type?.type_name ?? getContentTypeName(project.content_type_id).ko
  const dueDate = project.promised_delivery_date ?? project.requested_due_date

  return (
    <Link
      to={to}
      className={cn(
        'group block rounded-xl border border-slate-100 bg-white p-4 shadow-card',
        'transition-all duration-150 hover:border-primary-200 hover:shadow-card-hover',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
        className,
      )}
    >
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ContentTypeIcon code={project.content_type_id} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-primary-700">
              {project.title}
            </p>
            <p className="text-xs text-slate-400">{ctName}</p>
          </div>
        </div>
        <SlaStatusBadge status={project.sla_status} size="sm" />
      </div>

      {/* 고객 진행 상태 (클라이언트 모드) */}
      {mode === 'client' && (
        <div className="mt-3">
          <ClientStatusStepper status={project.status} />
        </div>
      )}

      {/* 어드민 상태 */}
      {mode === 'admin' && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={project.priority} size="sm" />
          <span className="text-xs text-slate-500">{project.organization?.name ?? ''}</span>
        </div>
      )}

      {/* 하단 정보 */}
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>
          {mode === 'admin' && project.primary_assignee
            ? `담당: ${project.primary_assignee.full_name}`
            : `요청자: ${project.requester?.full_name ?? ''}`}
        </span>
        {dueDate && (
          <span>마감 {dueDate}</span>
        )}
      </div>
    </Link>
  )
}
