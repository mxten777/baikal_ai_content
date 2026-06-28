import type { UUID, ContentTypeCode } from '@/types/enums'
import type { ProjectFilters, ProjectSortOption } from '@/types/api'

// ── 중앙 Query Key 팩토리 ─────────────────────────────────────────
// TanStack Query 캐시 무효화 / 선택적 갱신을 위한 계층적 key 구조

export const projectKeys = {
  all: ['projects'] as const,

  // Lists
  lists: () => [...projectKeys.all, 'list'] as const,
  clientList: (orgId: UUID, filters?: ProjectFilters, sort?: ProjectSortOption) =>
    [...projectKeys.lists(), 'client', orgId, { filters, sort }] as const,
  adminList: (filters?: ProjectFilters, sort?: ProjectSortOption) =>
    [...projectKeys.lists(), 'admin', { filters, sort }] as const,

  // Details
  details: () => [...projectKeys.all, 'detail'] as const,
  clientDetail: (projectId: UUID, orgId: UUID) =>
    [...projectKeys.details(), 'client', projectId, orgId] as const,
  adminDetail: (projectId: UUID) =>
    [...projectKeys.details(), 'admin', projectId] as const,

  // Stats
  stats: () => [...projectKeys.all, 'stats'] as const,
  clientStats: (orgId: UUID) => [...projectKeys.stats(), 'client', orgId] as const,
  adminStats: () => [...projectKeys.stats(), 'admin'] as const,
}

export const fileKeys = {
  all: ['files'] as const,
  project: (projectId: UUID) => [...fileKeys.all, 'project', projectId] as const,
  version: (versionId: UUID) => [...fileKeys.all, 'version', versionId] as const,
}

export const commentKeys = {
  all: ['comments'] as const,
  project: (projectId: UUID, includeInternal: boolean) =>
    [...commentKeys.all, 'project', projectId, { includeInternal }] as const,
}

export const activityKeys = {
  all: ['activities'] as const,
  project: (projectId: UUID) => [...activityKeys.all, 'project', projectId] as const,
}

// 콘텐츠 유형 이름 매핑 (DB 조인 없이 로컬 해석)
export const CONTENT_TYPE_LABELS: Record<string, { ko: string; en: string }> = {
  'ai-music': { ko: 'AI 음악', en: 'AI Music' },
  'ai-voice': { ko: 'AI 보이스', en: 'AI Voice' },
  'ai-script': { ko: 'AI 스크립트', en: 'AI Script' },
  'ai-video': { ko: 'AI 영상', en: 'AI Video' },
  'ai-image': { ko: 'AI 이미지', en: 'AI Image' },
}

export function getContentTypeName(code: ContentTypeCode): { ko: string; en: string } {
  return CONTENT_TYPE_LABELS[code] ?? { ko: code, en: code }
}
