import { useQuery } from '@tanstack/react-query'
import { commentKeys } from '@/lib/queryKeys'
import { getProjectComments } from '@/services/comments.service'
import type { UUID } from '@/types/enums'

// includeInternal=false → 클라이언트 포털 (내부 메모 차단)
// includeInternal=true → 어드민 포털 (전체 댓글)
export function useProjectComments(
  projectId: UUID | undefined,
  includeInternal: boolean,
) {
  return useQuery({
    queryKey: commentKeys.project(projectId ?? '', includeInternal),
    queryFn: () => getProjectComments(projectId!, { includeInternal }),
    enabled: Boolean(projectId),
    staleTime: 1000 * 30, // 30초 (댓글은 빠른 갱신)
  })
}
