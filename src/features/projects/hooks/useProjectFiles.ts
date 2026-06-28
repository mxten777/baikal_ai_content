import { useQuery } from '@tanstack/react-query'
import { fileKeys } from '@/lib/queryKeys'
import { getProjectFiles, getVersionFiles } from '@/services/files.service'
import type { UUID } from '@/types/enums'

export function useProjectFiles(projectId: UUID | undefined) {
  return useQuery({
    queryKey: fileKeys.project(projectId ?? ''),
    queryFn: () => getProjectFiles(projectId!),
    enabled: Boolean(projectId),
    staleTime: 1000 * 60 * 3,
  })
}

export function useVersionFiles(versionId: UUID | undefined) {
  return useQuery({
    queryKey: fileKeys.version(versionId ?? ''),
    queryFn: () => getVersionFiles(versionId!),
    enabled: Boolean(versionId),
    staleTime: 1000 * 60 * 3,
  })
}
