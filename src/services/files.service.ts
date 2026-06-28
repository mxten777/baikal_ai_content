import { supabase } from '@/lib/supabase'
import type { File } from '@/types/tables'
import type { UUID } from '@/types/enums'

// ── 프로젝트의 모든 파일 조회 (content_versions 경유) ──────────────
export async function getProjectFiles(projectId: UUID): Promise<File[]> {
  // 1. 해당 프로젝트의 버전 ID 목록
  const { data: versions, error: vErr } = await supabase
    .from('content_versions')
    .select('id')
    .eq('project_id', projectId)

  if (vErr) throw vErr
  if (!versions || versions.length === 0) return []

  const versionIds = versions.map((v) => v.id as UUID)

  // 2. 버전에 연결된 파일 조회
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .in('content_version_id', versionIds)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as File[]
}

// ── 특정 버전의 파일만 조회 ────────────────────────────────────────
export async function getVersionFiles(contentVersionId: UUID): Promise<File[]> {
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('content_version_id', contentVersionId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as File[]
}

// ── 파일 바이트 → 사람이 읽기 쉬운 단위 변환 ─────────────────────
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

// ── MIME 유형 → 간단 레이블 ────────────────────────────────────────
export function getMimeLabel(mimeType: string): string {
  const parts = mimeType.split('/')
  const sub = parts[1] ?? parts[0]
  const LABELS: Record<string, string> = {
    'audio/mpeg': 'MP3',
    'audio/wav': 'WAV',
    'audio/flac': 'FLAC',
    'audio/ogg': 'OGG',
    'video/mp4': 'MP4',
    'video/webm': 'WEBM',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'application/pdf': 'PDF',
    'text/plain': 'TXT',
    'image/png': 'PNG',
    'image/jpeg': 'JPG',
    'image/webp': 'WEBP',
  }
  return LABELS[mimeType] ?? sub.toUpperCase().slice(0, 4)
}
