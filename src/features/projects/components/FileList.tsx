import { cn } from '@/lib/cn'
import { FileDown, Music, FileText, Video, Image, File as FileIcon } from 'lucide-react'
import { formatFileSize, getMimeLabel } from '@/services/files.service'
import { EmptyState } from '@/components/ui/EmptyState'
import type { File } from '@/types/tables'

interface FileListProps {
  files: File[]
  showDownload?: boolean
  compact?: boolean
  emptyMessage?: string
  className?: string
}

function FileTypeIcon({ mime, className }: { mime: string; className?: string }) {
  if (mime.startsWith('audio/')) return <Music className={cn('h-4 w-4', className)} />
  if (mime.startsWith('video/')) return <Video className={cn('h-4 w-4', className)} />
  if (mime.startsWith('image/')) return <Image className={cn('h-4 w-4', className)} />
  if (mime.includes('word') || mime.includes('text')) return <FileText className={cn('h-4 w-4', className)} />
  return <FileIcon className={cn('h-4 w-4', className)} />
}

const MIME_BG: Record<string, string> = {
  audio: 'bg-purple-50 text-purple-600',
  video: 'bg-amber-50 text-amber-600',
  image: 'bg-green-50 text-green-600',
  text: 'bg-blue-50 text-blue-600',
  application: 'bg-blue-50 text-blue-600',
}

function getFileBg(mime: string): string {
  const type = mime.split('/')[0]
  return MIME_BG[type] ?? 'bg-slate-100 text-slate-600'
}

export function FileList({
  files,
  showDownload = false,
  compact = false,
  emptyMessage = '파일이 없습니다',
  className,
}: FileListProps) {
  if (files.length === 0) {
    return <EmptyState title={emptyMessage} size="sm" className={cn('py-6', className)} />
  }

  return (
    <ul
      className={cn('flex flex-col', compact ? 'gap-1' : 'gap-2', className)}
      role="list"
      aria-label="파일 목록"
    >
      {files.map((file) => (
        <li
          key={file.id}
          className={cn(
            'flex items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2.5',
            'transition-colors hover:border-slate-200 hover:bg-slate-50',
          )}
        >
          {/* 파일 유형 아이콘 */}
          <div
            className={cn(
              'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md',
              getFileBg(file.mime_type),
            )}
            aria-hidden="true"
          >
            <FileTypeIcon mime={file.mime_type} />
          </div>

          {/* 파일 정보 */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{file.file_name}</p>
            {!compact && (
              <p className="text-xs text-slate-400">
                {getMimeLabel(file.mime_type)} · {formatFileSize(file.file_size_bytes)}
                {file.is_final_deliverable && (
                  <span className="ml-1.5 rounded-full bg-success-100 px-1.5 py-0.5 text-[10px] font-semibold text-success-700">
                    납품파일
                  </span>
                )}
              </p>
            )}
          </div>

          {/* 다운로드 버튼 (published 파일만) */}
          {showDownload && file.is_published && (
            <a
              href={`/files/${file.id}/download`}
              className={cn(
                'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md',
                'text-slate-400 hover:bg-primary-50 hover:text-primary-600',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              )}
              aria-label={`${file.file_name} 다운로드`}
            >
              <FileDown className="h-4 w-4" />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
