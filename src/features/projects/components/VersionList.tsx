import { cn } from '@/lib/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { FileList } from './FileList'
import { Layers } from 'lucide-react'
import type { ContentOutput, ContentVersion } from '@/types/tables'
import type { File } from '@/types/tables'

interface VersionWithFiles extends ContentVersion {
  files: File[]
}

interface OutputWithVersions extends ContentOutput {
  versions: VersionWithFiles[]
}

interface VersionListProps {
  outputs: OutputWithVersions[]
  showAllFiles?: boolean     // 어드민: 모든 파일 / 클라이언트: is_published만
  emptyMessage?: string
  className?: string
}

export function VersionList({
  outputs,
  showAllFiles = false,
  emptyMessage = '납품 파일이 없습니다',
  className,
}: VersionListProps) {
  if (outputs.length === 0) {
    return (
      <EmptyState
        title={emptyMessage}
        icon={Layers}
        size="sm"
        className={cn('py-8', className)}
      />
    )
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {outputs.map((output) => {
        const latestVersion = output.versions.at(-1)
        const allFiles = output.versions.flatMap((v) => v.files)
        const visibleFiles = showAllFiles
          ? allFiles
          : allFiles.filter((f) => f.is_published)

        return (
          <div
            key={output.id}
            className="rounded-xl border border-slate-100 bg-white overflow-hidden"
          >
            {/* 아웃풋 헤더 */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-50 bg-slate-50/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-700">
                  산출물 #{output.output_number}
                </span>
                {latestVersion && (
                  <span className="text-xs text-slate-400">v{latestVersion.version_number}</span>
                )}
              </div>
              {output.is_final && (
                <span className="rounded-full bg-success-100 px-2 py-0.5 text-[10px] font-semibold text-success-700">
                  최종
                </span>
              )}
            </div>

            {/* 버전 목록 (어드민은 전체 버전 히스토리, 클라이언트는 최신만) */}
            <div className="p-4">
              {showAllFiles ? (
                // 어드민: 버전별로 그룹화
                <div className="flex flex-col gap-3">
                  {output.versions.map((version) => (
                    <div key={version.id}>
                      <p className="mb-1.5 text-xs font-semibold text-slate-500">
                        버전 {version.version_number}
                        {version.is_published && (
                          <span className="ml-1 text-primary-600">(게시됨)</span>
                        )}
                      </p>
                      <FileList files={version.files} compact />
                    </div>
                  ))}
                </div>
              ) : (
                // 클라이언트: published 파일만 표시
                <FileList files={visibleFiles} showDownload emptyMessage="공개된 파일이 없습니다" />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
