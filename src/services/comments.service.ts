import { supabase } from '@/lib/supabase'
import type { Comment } from '@/types/tables'
import type { UUID } from '@/types/enums'

export interface CommentQueryOptions {
  includeInternal: boolean  // true: 어드민, false: 클라이언트
}

// ── 프로젝트 댓글 조회 ────────────────────────────────────────────
// 보안 핵심: 클라이언트 화면에서는 반드시 includeInternal=false
export async function getProjectComments(
  projectId: UUID,
  options: CommentQueryOptions,
): Promise<Comment[]> {
  let query = supabase
    .from('comments')
    .select('*')
    .eq('project_id', projectId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })

  // 클라이언트 포털: 내부 메모 완전 차단
  if (!options.includeInternal) {
    query = query.eq('is_internal', false)
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Comment[]
}
