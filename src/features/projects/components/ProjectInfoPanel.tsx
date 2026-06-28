import { cn } from '@/lib/cn'
import { getContentTypeName } from '@/lib/queryKeys'
import { SlaIndicator } from './SlaIndicator'
import type { Project, Organization, OrganizationUser, StaffUser } from '@/types/tables'

interface ProjectInfoPanelProps {
  project: Project & {
    organization?: Pick<Organization, 'name'> | null
    requester?: Pick<OrganizationUser, 'full_name' | 'email'> | null
    primary_assignee?: Pick<StaffUser, 'full_name' | 'email'> | null
  }
  mode: 'client' | 'admin'
  className?: string
}

interface InfoRowProps {
  label: string
  value: string | undefined | null
  copyable?: boolean
}

function InfoRow({ label, value }: InfoRowProps) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2">
      <dt className="w-24 flex-shrink-0 text-xs text-slate-400">{label}</dt>
      <dd className="text-xs font-medium text-slate-700">{value}</dd>
    </div>
  )
}

export function ProjectInfoPanel({ project, mode, className }: ProjectInfoPanelProps) {
  const ctName = getContentTypeName(project.content_type_id).ko

  return (
    <div className={cn('rounded-xl border border-slate-100 bg-white p-4', className)}>
      <h2 className="mb-3 text-base font-semibold text-slate-800">{project.title}</h2>

      <div className="mb-4">
        <SlaIndicator
          status={project.sla_status}
          dueDate={project.promised_delivery_date ?? project.requested_due_date}
        />
      </div>

      <dl className="flex flex-col gap-2">
        <InfoRow label="콘텐츠 유형" value={ctName} />
        {mode === 'admin' && project.organization && (
          <InfoRow label="조직" value={project.organization.name} />
        )}
        {mode === 'admin' && project.requester && (
          <InfoRow label="요청자" value={`${project.requester.full_name} (${project.requester.email})`} />
        )}
        {mode === 'client' && project.requester && (
          <InfoRow label="요청자" value={project.requester.full_name} />
        )}
        {mode === 'admin' && project.primary_assignee && (
          <InfoRow label="담당자" value={project.primary_assignee.full_name} />
        )}
        <InfoRow label="요청 마감일" value={project.requested_due_date ?? undefined} />
        <InfoRow label="납품 예정일" value={project.promised_delivery_date ?? undefined} />
        <InfoRow label="수정 횟수" value={
          project.max_revisions != null
            ? `${project.current_revision_count} / ${project.max_revisions}회`
            : project.current_revision_count > 0 ? `${project.current_revision_count}회` : undefined
        } />
      </dl>
    </div>
  )
}
