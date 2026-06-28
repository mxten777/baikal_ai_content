import { supabase } from '@/lib/supabase'
import type { ActivityLog } from '@/types/tables'
import type { UUID } from '@/types/enums'

// ── 프로젝트 활동 로그 조회 ───────────────────────────────────────
// 어드민 전용 — 클라이언트에게 직접 노출하지 않음
export async function getProjectActivities(
  projectId: UUID,
  limit = 50,
): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []) as ActivityLog[]
}

// ── action_code → 한국어 레이블 ────────────────────────────────────
const ACTION_LABELS: Record<string, string> = {
  project_created: '프로젝트 생성',
  status_changed: '상태 변경',
  assignee_set: '담당자 배정',
  assignee_changed: '담당자 변경',
  comment_added: '댓글 등록',
  internal_note_added: '내부 메모 등록',
  file_uploaded: '파일 업로드',
  file_deleted: '파일 삭제',
  version_published: '버전 게시',
  revision_requested: '수정 요청',
  revision_resolved: '수정 완료',
  project_delivered: '납품 완료',
  project_completed: '프로젝트 완료',
  project_cancelled: '프로젝트 취소',
  deadline_updated: '마감일 변경',
}

export function getActivityLabel(actionCode: string): string {
  return ACTION_LABELS[actionCode] ?? actionCode
}
