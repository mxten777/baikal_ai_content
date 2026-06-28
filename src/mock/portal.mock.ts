// Client Portal Mock Data
// Sprint 1-2용 — Supabase 연결 전 UI 검증용

import type { ProjectStatus, SlaStatus } from '@/types/enums'

export interface MockProject {
  id: string
  title: string
  contentType: string
  status: ProjectStatus
  slaStatus: SlaStatus
  dueDate: string
  createdAt: string
  assignee: string | null
  revisionCount: number
  maxRevisions: number
}

export interface MockNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  body: string
  read: boolean
  createdAt: string
}

export interface MockDeliverable {
  id: string
  projectTitle: string
  fileName: string
  fileType: 'music' | 'voice' | 'script' | 'video'
  fileSize: string
  deliveredAt: string
}

export const PORTAL_MOCK_STATS = {
  activeProjects: 3,
  pendingReview: 1,
  monthlyRequests: 7,
  remainingRevisions: 12,
}

export const PORTAL_MOCK_PROJECTS: MockProject[] = [
  {
    id: 'proj-001',
    title: '2025 브랜드 캠페인 BGM',
    contentType: '음악',
    status: 'IN_PRODUCTION',
    slaStatus: 'NORMAL',
    dueDate: '2025-07-10',
    createdAt: '2025-06-20',
    assignee: '김민준',
    revisionCount: 1,
    maxRevisions: 3,
  },
  {
    id: 'proj-002',
    title: '제품 소개 영상 내레이션',
    contentType: '보이스',
    status: 'CLIENT_REVIEW',
    slaStatus: 'DUE_SOON',
    dueDate: '2025-07-03',
    createdAt: '2025-06-15',
    assignee: '박서연',
    revisionCount: 2,
    maxRevisions: 3,
  },
  {
    id: 'proj-003',
    title: 'SNS 콘텐츠 스크립트 5종',
    contentType: '스크립트',
    status: 'PLANNING',
    slaStatus: 'NORMAL',
    dueDate: '2025-07-15',
    createdAt: '2025-06-25',
    assignee: null,
    revisionCount: 0,
    maxRevisions: 2,
  },
  {
    id: 'proj-004',
    title: '하반기 IR 발표 스크립트',
    contentType: '스크립트',
    status: 'DELIVERED',
    slaStatus: 'DELIVERED',
    dueDate: '2025-06-30',
    createdAt: '2025-06-01',
    assignee: '이지훈',
    revisionCount: 1,
    maxRevisions: 2,
  },
]

export const PORTAL_MOCK_NOTIFICATIONS: MockNotification[] = [
  {
    id: 'notif-001',
    type: 'warning',
    title: '검토 요청',
    body: '제품 소개 영상 내레이션 검토가 요청되었습니다',
    read: false,
    createdAt: '2025-06-28T09:30:00',
  },
  {
    id: 'notif-002',
    type: 'success',
    title: '납품 완료',
    body: '하반기 IR 발표 스크립트가 납품되었습니다',
    read: false,
    createdAt: '2025-06-27T16:00:00',
  },
  {
    id: 'notif-003',
    type: 'info',
    title: '제작 시작',
    body: '2025 브랜드 캠페인 BGM 제작이 시작되었습니다',
    read: true,
    createdAt: '2025-06-26T11:00:00',
  },
]

export interface MockRevision {
  id: string
  projectId: string
  projectTitle: string
  contentType: string
  revisionNumber: number
  maxRevisions: number
  status: 'pending' | 'acknowledged' | 'in_progress' | 'resolved'
  description: string
  createdAt: string
  resolvedAt: string | null
}

export const PORTAL_MOCK_REVISIONS: MockRevision[] = [
  {
    id: 'rev-001',
    projectId: 'proj-002',
    projectTitle: '제품 소개 영상 내레이션',
    contentType: '보이스',
    revisionNumber: 2,
    maxRevisions: 3,
    status: 'in_progress',
    description: '2번째 단락 톤을 더 부드럽게 조정 요청드립니다. 현재 버전보다 약간 낮고 따뜻한 느낌으로 변경 부탁드립니다.',
    createdAt: '2025-06-27T14:30:00',
    resolvedAt: null,
  },
  {
    id: 'rev-002',
    projectId: 'proj-001',
    projectTitle: '2025 브랜드 캠페인 BGM',
    contentType: '음악',
    revisionNumber: 1,
    maxRevisions: 3,
    status: 'resolved',
    description: '도입부 5초를 좀 더 임팩트 있게 수정 요청',
    createdAt: '2025-06-22T10:00:00',
    resolvedAt: '2025-06-24T15:00:00',
  },
]

export const PORTAL_MOCK_DELIVERABLES: MockDeliverable[] = [
  {
    id: 'del-001',
    projectTitle: '하반기 IR 발표 스크립트',
    fileName: 'IR_script_final_v3.docx',
    fileType: 'script',
    fileSize: '48 KB',
    deliveredAt: '2025-06-27',
  },
  {
    id: 'del-002',
    projectTitle: 'Q1 광고 BGM',
    fileName: 'ad_bgm_30sec_v2.mp3',
    fileType: 'music',
    fileSize: '3.2 MB',
    deliveredAt: '2025-06-10',
  },
]
