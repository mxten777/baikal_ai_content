import { useQuery } from '@tanstack/react-query'
import { projectKeys } from '@/lib/queryKeys'
import {
  getAdminProjects,
  getAdminProjectDetail,
  getAdminProjectStats,
} from '@/services/projects.service'
import type { ProjectFilters, ProjectSortOption } from '@/types/api'
import type { UUID } from '@/types/enums'

// ── 어드민 포털 프로젝트 목록 ─────────────────────────────────────
export function useAdminProjects(
  filters?: ProjectFilters,
  sort?: ProjectSortOption,
) {
  return useQuery({
    queryKey: projectKeys.adminList(filters, sort),
    queryFn: () => getAdminProjects(filters, sort),
    staleTime: 1000 * 60 * 2,
  })
}

// ── 어드민 포털 프로젝트 상세 ─────────────────────────────────────
export function useAdminProjectDetail(projectId: UUID | undefined) {
  return useQuery({
    queryKey: projectKeys.adminDetail(projectId ?? ''),
    queryFn: () => getAdminProjectDetail(projectId!),
    enabled: Boolean(projectId),
    staleTime: 1000 * 60 * 1,
  })
}

// ── 어드민 포털 통계 ──────────────────────────────────────────────
export function useAdminProjectStats() {
  return useQuery({
    queryKey: projectKeys.adminStats(),
    queryFn: getAdminProjectStats,
    staleTime: 1000 * 60 * 5,
  })
}
