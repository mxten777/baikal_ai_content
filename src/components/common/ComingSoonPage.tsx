import { Construction } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb, type BreadcrumbItem } from '@/components/layout/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'

interface ComingSoonPageProps {
  title: string
  description?: string
  breadcrumb?: BreadcrumbItem[]
  sprint?: string
}

// Sprint 미구현 페이지용 범용 placeholder
export function ComingSoonPage({
  title,
  description,
  breadcrumb,
  sprint = 'Sprint 1-3',
}: ComingSoonPageProps) {
  return (
    <div className="flex flex-col gap-6">
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      <PageHeader title={title} />
      <div className="rounded-xl border border-slate-100 bg-white shadow-card">
        <EmptyState
          title={`${title} 준비 중`}
          description={description ?? `이 기능은 ${sprint}에서 구현됩니다`}
          icon={Construction}
          size="lg"
        />
      </div>
    </div>
  )
}
