import { useQuery } from '@tanstack/react-query'
import { projectKeys } from '@/lib/queryKeys'
import {
  getClientProjects,
  getClientProjectDetail,
  getClientProjectStats,
} from '@/services/projects.service'
import { useAuth } from '@/hooks/useAuth'
import type { ProjectFilters, ProjectSortOption } from '@/types/api'
import type { UUID } from '@/types/enums'

// ── 클라이언트 포털 프로젝트 목록 ────────────────────────────────
export function useClientProjects(
  filters?: ProjectFilters,
  sort?: ProjectSortOption,
) {
  const { organizationId } = useAuth()

  return useQuery({
    queryKey: projectKeys.clientList(organizationId ?? '', filters, sort),
    queryFn: () => getClientProjects(organizationId!, filters, sort),
    enabled: Boolean(organizationId),
    staleTime: 1000 * 60 * 2, // 2분
  })
}

// ── 클라이언트 포털 프로젝트 상세 ────────────────────────────────
export function useClientProjectDetail(projectId: UUID | undefined) {
  const { organizationId } = useAuth()

  return useQuery({
    queryKey: projectKeys.clientDetail(projectId ?? '', organizationId ?? ''),
    queryFn: () => getClientProjectDetail(projectId!, organizationId!),
    enabled: Boolean(projectId) && Boolean(organizationId),
    staleTime: 1000 * 60 * 1, // 1분
  })
}

// ── 클라이언트 포털 통계 ──────────────────────────────────────────
export function useClientProjectStats() {
  const { organizationId } = useAuth()

  return useQuery({
    queryKey: projectKeys.clientStats(organizationId ?? ''),
    queryFn: () => getClientProjectStats(organizationId!),
    enabled: Boolean(organizationId),
    staleTime: 1000 * 60 * 5, // 5분
  })
}
