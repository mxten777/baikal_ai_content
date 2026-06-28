import { Download, Music, Mic, FileText, Video } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { DataCard } from '@/components/ui/DataCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { PORTAL_MOCK_DELIVERABLES } from '@/mock/portal.mock'
import { cn } from '@/lib/cn'

const FILE_TYPE_CONFIG = {
  music: { label: 'MP3', icon: Music, color: 'bg-purple-50 text-purple-600' },
  voice: { label: 'WAV', icon: Mic, color: 'bg-blue-50 text-blue-600' },
  script: { label: 'DOC', icon: FileText, color: 'bg-green-50 text-green-600' },
  video: { label: 'MP4', icon: Video, color: 'bg-amber-50 text-amber-600' },
}

export function PortalDeliverablesPage() {
  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '납품함' }]} />

      <PageHeader
        title="납품함"
        subtitle="납품된 파일을 확인하고 다운로드하세요"
      />

      {PORTAL_MOCK_DELIVERABLES.length === 0 ? (
        <EmptyState
          title="납품된 파일이 없습니다"
          description="프로젝트가 완료되면 납품 파일이 여기에 표시됩니다"
          icon={Download}
        />
      ) : (
        <DataCard title={`전체 ${PORTAL_MOCK_DELIVERABLES.length}건`} noPadding>
          <ul className="divide-y divide-slate-100">
            {PORTAL_MOCK_DELIVERABLES.map((d) => {
              const cfg = FILE_TYPE_CONFIG[d.fileType]
              const Icon = cfg.icon
              return (
                <li key={d.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                  <div className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold', cfg.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{d.fileName}</p>
                    <p className="text-xs text-slate-500">{d.projectTitle}</p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                      <span>{cfg.label}</span>
                      <span>{d.fileSize}</span>
                      <span>납품일 {d.deliveredAt}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                    title="Supabase Storage 연결 후 사용 가능"
                  >
                    다운로드
                  </Button>
                </li>
              )
            })}
          </ul>
        </DataCard>
      )}
    </div>
  )
}

