import type { ProjectStatus } from '@/types/enums'

// ── 고객 노출용 4단계 상태 ─────────────────────────────────────────
// 내부 14개 상태를 클라이언트 포털에서 4단계로 추상화
export type ClientProjectStatus = 'RECEIVED' | 'IN_PROGRESS' | 'REVIEW' | 'DONE'

export interface ClientStatusInfo {
  status: ClientProjectStatus
  label: string
  description: string
  step: 1 | 2 | 3 | 4
}

// 내부 → 고객 상태 매핑 테이블
const STATUS_MAP: Record<ProjectStatus, ClientProjectStatus> = {
  DRAFT: 'RECEIVED',
  SUBMITTED: 'RECEIVED',
  PENDING_INFO: 'RECEIVED',
  ACCEPTED: 'IN_PROGRESS',
  PLANNING: 'IN_PROGRESS',
  IN_PRODUCTION: 'IN_PROGRESS',
  INTERNAL_REVIEW: 'IN_PROGRESS',
  CLIENT_REVIEW: 'REVIEW',
  REVISION_REQUESTED: 'REVIEW',
  APPROVED: 'REVIEW',
  DELIVERED: 'DONE',
  COMPLETED: 'DONE',
  ARCHIVED: 'DONE',
  CANCELLED: 'DONE',
}

const CLIENT_STATUS_INFO: Record<ClientProjectStatus, ClientStatusInfo> = {
  RECEIVED: {
    status: 'RECEIVED',
    label: '요청 접수',
    description: '요청이 접수되어 검토 중입니다',
    step: 1,
  },
  IN_PROGRESS: {
    status: 'IN_PROGRESS',
    label: '제작 진행',
    description: '전문 팀이 콘텐츠를 제작하고 있습니다',
    step: 2,
  },
  REVIEW: {
    status: 'REVIEW',
    label: '검토 및 수정',
    description: '검토 또는 수정 진행 중입니다',
    step: 3,
  },
  DONE: {
    status: 'DONE',
    label: '완료',
    description: '제작이 완료되었습니다',
    step: 4,
  },
}

// 내부 상태 → 고객 상태 정보
export function toClientStatus(internal: ProjectStatus): ClientStatusInfo {
  const clientStatus = STATUS_MAP[internal]
  return CLIENT_STATUS_INFO[clientStatus]
}

// 내부 상태 → 고객 레이블 (간단 버전)
export function toClientStatusLabel(internal: ProjectStatus): string {
  return toClientStatus(internal).label
}

// 내부 상태 레이블 (어드민 용)
const INTERNAL_STATUS_LABELS: Record<ProjectStatus, string> = {
  DRAFT: '초안',
  SUBMITTED: '제출됨',
  PENDING_INFO: '정보 요청',
  ACCEPTED: '접수됨',
  PLANNING: '기획 중',
  IN_PRODUCTION: '제작 중',
  INTERNAL_REVIEW: '내부 검토',
  CLIENT_REVIEW: '고객 검토',
  REVISION_REQUESTED: '수정 요청',
  APPROVED: '승인됨',
  DELIVERED: '납품됨',
  COMPLETED: '완료',
  ARCHIVED: '아카이브',
  CANCELLED: '취소됨',
}

export function toInternalStatusLabel(status: ProjectStatus): string {
  return INTERNAL_STATUS_LABELS[status]
}

// 상태별 색상 (Tailwind class)
export type StatusColor = 'slate' | 'blue' | 'amber' | 'green' | 'red' | 'purple' | 'indigo'

const INTERNAL_STATUS_COLORS: Record<ProjectStatus, StatusColor> = {
  DRAFT: 'slate',
  SUBMITTED: 'blue',
  PENDING_INFO: 'amber',
  ACCEPTED: 'blue',
  PLANNING: 'indigo',
  IN_PRODUCTION: 'purple',
  INTERNAL_REVIEW: 'indigo',
  CLIENT_REVIEW: 'amber',
  REVISION_REQUESTED: 'amber',
  APPROVED: 'green',
  DELIVERED: 'green',
  COMPLETED: 'green',
  ARCHIVED: 'slate',
  CANCELLED: 'red',
}

export function getStatusColor(status: ProjectStatus): StatusColor {
  return INTERNAL_STATUS_COLORS[status]
}

const CLIENT_STATUS_COLORS: Record<ClientProjectStatus, StatusColor> = {
  RECEIVED: 'blue',
  IN_PROGRESS: 'purple',
  REVIEW: 'amber',
  DONE: 'green',
}

export function getClientStatusColor(status: ClientProjectStatus): StatusColor {
  return CLIENT_STATUS_COLORS[status]
}
