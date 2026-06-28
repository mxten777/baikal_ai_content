import { useQuery } from '@tanstack/react-query'
import { activityKeys } from '@/lib/queryKeys'
import { getProjectActivities } from '@/services/activity.service'
import type { UUID } from '@/types/enums'

// 어드민 전용 — 클라이언트 화면에서 직접 사용 금지
export function useProjectActivities(projectId: UUID | undefined, limit = 50) {
  return useQuery({
    queryKey: activityKeys.project(projectId ?? ''),
    queryFn: () => getProjectActivities(projectId!, limit),
    enabled: Boolean(projectId),
    staleTime: 1000 * 60 * 1,
  })
}
