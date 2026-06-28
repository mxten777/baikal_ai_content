// Admin Portal Mock Data
// Sprint 1-2용 — Supabase 연결 전 UI 검증용

import type { ProjectStatus, SlaStatus, ProjectPriority } from '@/types/enums'

export interface AdminMockProject {
  id: string
  title: string
  orgName: string
  orgId: string
  contentType: string
  status: ProjectStatus
  slaStatus: SlaStatus
  priority: ProjectPriority
  dueDate: string
  createdAt: string
  assignee: string | null
  assigneeInitial: string | null
  requester: string
  revisionCount: number
  maxRevisions: number
}

export interface AdminMockQueueItem {
  id: string
  projectTitle: string
  orgName: string
  contentType: string
  priority: ProjectPriority
  receivedAt: string
  requester: string
}

export interface AdminMockActivity {
  id: string
  action: string
  projectTitle: string
  actor: string
  actorType: 'staff' | 'org_user'
  timestamp: string
}

export interface AdminMockStaffLoad {
  name: string
  role: string
  activeProjects: number
  pendingTasks: number
  avatarInitial: string
}

export interface AdminMockRevision {
  id: string
  projectId: string
  projectTitle: string
  orgName: string
  contentType: string
  revisionNumber: number
  maxRevisions: number
  status: 'pending' | 'acknowledged' | 'in_progress' | 'resolved'
  description: string
  requester: string
  assignee: string | null
  createdAt: string
  resolvedAt: string | null
}

export interface AdminMockOrg {
  id: string
  name: string
  plan: string
  planColor: string
  subscriptionStatus: 'active' | 'suspended' | 'expired'
  activeProjects: number
  totalUsers: number
  accountManager: string | null
  lastRequestAt: string | null
  slaRisk: boolean
  monthlyUsed: number
  monthlyLimit: number
}

export interface AdminMockTimelineEntry {
  id: string
  status: ProjectStatus
  label: string
  actor: string
  actorType: 'staff' | 'org_user' | 'system'
  timestamp: string
}

export interface AdminMockComment {
  id: string
  content: string
  author: string
  authorType: 'staff' | 'org_user'
  isInternal: boolean
  timestamp: string
}

export interface AdminMockFile {
  id: string
  fileName: string
  fileType: string
  fileSize: string
  versionLabel: string
  isFinal: boolean
  uploadedBy: string
  uploadedAt: string
}

export interface AdminMockProjectDetail extends AdminMockProject {
  description: string
  purpose: string
  targetAudience: string
  tone: string
  duration: string
  referenceUrl: string | null
  timeline: AdminMockTimelineEntry[]
  files: AdminMockFile[]
  comments: AdminMockComment[]
  revisions: AdminMockRevision[]
}

// ── Stats ────────────────────────────────────────────────────────
export const ADMIN_MOCK_STATS = {
  todayNewRequests: 4,
  activeProjects: 18,
  pendingRevisions: 3,
  dueTodayProjects: 2,
  slaRiskProjects: 2,
}

// ── Projects ─────────────────────────────────────────────────────
export const ADMIN_MOCK_PROJECTS: AdminMockProject[] = [
  {
    id: 'proj-001',
    title: '2025 브랜드 캠페인 BGM',
    orgName: '스타트업 코리아',
    orgId: 'org-001',
    contentType: '음악',
    status: 'IN_PRODUCTION',
    slaStatus: 'NORMAL',
    priority: 'normal',
    dueDate: '2025-07-10',
    createdAt: '2025-06-20T09:00:00',
    assignee: '김민준',
    assigneeInitial: '김',
    requester: '이담당',
    revisionCount: 1,
    maxRevisions: 3,
  },
  {
    id: 'proj-002',
    title: '제품 소개 영상 내레이션',
    orgName: '테크비전 주식회사',
    orgId: 'org-002',
    contentType: '보이스',
    status: 'CLIENT_REVIEW',
    slaStatus: 'DUE_SOON',
    priority: 'high',
    dueDate: '2025-07-03',
    createdAt: '2025-06-15T14:00:00',
    assignee: '박서연',
    assigneeInitial: '박',
    requester: '박마케',
    revisionCount: 2,
    maxRevisions: 3,
  },
  {
    id: 'proj-003',
    title: 'SNS 콘텐츠 스크립트 5종',
    orgName: '글로벌 마케팅 그룹',
    orgId: 'org-003',
    contentType: '스크립트',
    status: 'PLANNING',
    slaStatus: 'NORMAL',
    priority: 'normal',
    dueDate: '2025-07-15',
    createdAt: '2025-06-25T10:00:00',
    assignee: null,
    assigneeInitial: null,
    requester: '최콘텐',
    revisionCount: 0,
    maxRevisions: 2,
  },
  {
    id: 'proj-004',
    title: '하반기 IR 발표 스크립트',
    orgName: '스타트업 코리아',
    orgId: 'org-001',
    contentType: '스크립트',
    status: 'DELIVERED',
    slaStatus: 'DELIVERED',
    priority: 'high',
    dueDate: '2025-06-30',
    createdAt: '2025-06-01T09:00:00',
    assignee: '이지훈',
    assigneeInitial: '이',
    requester: '이담당',
    revisionCount: 1,
    maxRevisions: 2,
  },
  {
    id: 'proj-005',
    title: '기업 홍보 영상 BGM',
    orgName: '디지털 솔루션즈',
    orgId: 'org-004',
    contentType: '음악',
    status: 'INTERNAL_REVIEW',
    slaStatus: 'OVERDUE',
    priority: 'urgent',
    dueDate: '2025-06-27',
    createdAt: '2025-06-10T11:00:00',
    assignee: '이지훈',
    assigneeInitial: '이',
    requester: '김대리',
    revisionCount: 0,
    maxRevisions: 3,
  },
  {
    id: 'proj-006',
    title: '교육 콘텐츠 내레이션',
    orgName: '에듀테크 플랫폼',
    orgId: 'org-005',
    contentType: '보이스',
    status: 'REVISION_REQUESTED',
    slaStatus: 'DUE_SOON',
    priority: 'high',
    dueDate: '2025-07-05',
    createdAt: '2025-06-18T09:00:00',
    assignee: '박서연',
    assigneeInitial: '박',
    requester: '정교육',
    revisionCount: 1,
    maxRevisions: 2,
  },
  {
    id: 'proj-007',
    title: '유튜브 채널 인트로 BGM',
    orgName: '크리에이티브 스튜디오',
    orgId: 'org-006',
    contentType: '음악',
    status: 'SUBMITTED',
    slaStatus: 'NORMAL',
    priority: 'normal',
    dueDate: '2025-07-20',
    createdAt: '2025-06-28T08:30:00',
    assignee: null,
    assigneeInitial: null,
    requester: '최유진',
    revisionCount: 0,
    maxRevisions: 3,
  },
  {
    id: 'proj-008',
    title: '투자 설명회 발표 스크립트',
    orgName: '핀테크 스타트업',
    orgId: 'org-007',
    contentType: '스크립트',
    status: 'SUBMITTED',
    slaStatus: 'NORMAL',
    priority: 'urgent',
    dueDate: '2025-07-02',
    createdAt: '2025-06-28T10:00:00',
    assignee: null,
    assigneeInitial: null,
    requester: '오준혁',
    revisionCount: 0,
    maxRevisions: 2,
  },
  {
    id: 'proj-009',
    title: '앱 출시 프레스 릴리즈',
    orgName: '모바일 테크',
    orgId: 'org-008',
    contentType: '스크립트',
    status: 'ACCEPTED',
    slaStatus: 'NORMAL',
    priority: 'high',
    dueDate: '2025-07-08',
    createdAt: '2025-06-28T09:15:00',
    assignee: '김민준',
    assigneeInitial: '김',
    requester: '강민서',
    revisionCount: 0,
    maxRevisions: 2,
  },
  {
    id: 'proj-010',
    title: '브랜드 송 제작',
    orgName: '라이프스타일 브랜드',
    orgId: 'org-009',
    contentType: '음악',
    status: 'SUBMITTED',
    slaStatus: 'NORMAL',
    priority: 'normal',
    dueDate: '2025-07-25',
    createdAt: '2025-06-28T10:45:00',
    assignee: null,
    assigneeInitial: null,
    requester: '한소희',
    revisionCount: 0,
    maxRevisions: 3,
  },
]

// ── Project Detail ───────────────────────────────────────────────
export const ADMIN_MOCK_PROJECT_DETAIL: AdminMockProjectDetail = {
  ...ADMIN_MOCK_PROJECTS[1], // proj-002: 제품 소개 영상 내레이션
  description: '신제품 런칭에 맞춰 제품 소개 영상에 사용할 내레이션을 제작합니다.',
  purpose: '신제품 출시 홍보 영상 내레이션. 테크비전 테크놀로지 X200 모델 제품 페이지 및 광고 영상에 활용 예정.',
  targetAudience: 'IT 솔루션 도입을 검토 중인 중소기업 및 스타트업 의사결정자',
  tone: '전문적이고 신뢰감 있는 톤, 남성 보이스 선호',
  duration: '60초 (본편), 15초 (숏폼 편집본)',
  referenceUrl: 'https://youtube.com/example-reference',
  timeline: [
    { id: 'tl-001', status: 'SUBMITTED', label: '요청 접수', actor: '박마케 (테크비전)', actorType: 'org_user', timestamp: '2025-06-15T14:00:00' },
    { id: 'tl-002', status: 'ACCEPTED', label: '요청 접수됨', actor: '최민아 (매니저)', actorType: 'staff', timestamp: '2025-06-16T09:30:00' },
    { id: 'tl-003', status: 'PLANNING', label: '기획 시작', actor: '박서연', actorType: 'staff', timestamp: '2025-06-17T10:00:00' },
    { id: 'tl-004', status: 'IN_PRODUCTION', label: '제작 시작', actor: '박서연', actorType: 'staff', timestamp: '2025-06-20T11:00:00' },
    { id: 'tl-005', status: 'INTERNAL_REVIEW', label: '내부 검토 요청', actor: '박서연', actorType: 'staff', timestamp: '2025-06-25T16:00:00' },
    { id: 'tl-006', status: 'CLIENT_REVIEW', label: '고객 검토 요청', actor: '박서연', actorType: 'staff', timestamp: '2025-06-27T14:00:00' },
  ],
  files: [
    { id: 'f-001', fileName: 'narration_v1_draft.mp3', fileType: 'audio/mp3', fileSize: '8.2 MB', versionLabel: 'v1 초안', isFinal: false, uploadedBy: '박서연', uploadedAt: '2025-06-25T16:00:00' },
    { id: 'f-002', fileName: 'narration_v2_revised.mp3', fileType: 'audio/mp3', fileSize: '8.5 MB', versionLabel: 'v2 수정본', isFinal: true, uploadedBy: '박서연', uploadedAt: '2025-06-27T14:00:00' },
  ],
  comments: [
    { id: 'c-001', content: '내레이션 1차 버전 업로드했습니다. 전체적인 톤과 속도 확인 부탁드립니다.', author: '박서연', authorType: 'staff', isInternal: false, timestamp: '2025-06-25T16:05:00' },
    { id: 'c-002', content: '속도는 적절한데 3번째 문단 시작 부분 억양이 조금 부자연스럽습니다. 수정 요청드립니다.', author: '박마케 (테크비전)', authorType: 'org_user', isInternal: false, timestamp: '2025-06-26T10:30:00' },
    { id: 'c-003', content: '[내부 메모] 고객이 특정 단어 발음에 민감하게 반응함. 다음 버전에서 "솔루션" 발음 특히 주의.', author: '박서연', authorType: 'staff', isInternal: true, timestamp: '2025-06-26T11:00:00' },
    { id: 'c-004', content: '2차 버전 수정 완료했습니다. 지적하신 부분 개선했습니다.', author: '박서연', authorType: 'staff', isInternal: false, timestamp: '2025-06-27T14:05:00' },
  ],
  revisions: [
    {
      id: 'rev-admin-001',
      projectId: 'proj-002',
      projectTitle: '제품 소개 영상 내레이션',
      orgName: '테크비전 주식회사',
      contentType: '보이스',
      revisionNumber: 2,
      maxRevisions: 3,
      status: 'in_progress',
      description: '3번째 문단 억양 부자연스러움. 속도는 적절하나 해당 부분만 재녹음 요청.',
      requester: '박마케',
      assignee: '박서연',
      createdAt: '2025-06-26T10:30:00',
      resolvedAt: null,
    },
  ],
}

// ── Queue ────────────────────────────────────────────────────────
export const ADMIN_MOCK_QUEUE: AdminMockQueueItem[] = [
  {
    id: 'q-001',
    projectTitle: '유튜브 채널 인트로 BGM',
    orgName: '크리에이티브 스튜디오',
    contentType: '음악',
    priority: 'normal',
    receivedAt: '2025-06-28T08:30:00',
    requester: '최유진',
  },
  {
    id: 'q-002',
    projectTitle: '앱 출시 프레스 릴리즈',
    orgName: '모바일 테크',
    contentType: '스크립트',
    priority: 'high',
    receivedAt: '2025-06-28T09:15:00',
    requester: '강민서',
  },
  {
    id: 'q-003',
    projectTitle: '투자 설명회 발표 스크립트',
    orgName: '핀테크 스타트업',
    contentType: '스크립트',
    priority: 'urgent',
    receivedAt: '2025-06-28T10:00:00',
    requester: '오준혁',
  },
  {
    id: 'q-004',
    projectTitle: '브랜드 송 제작',
    orgName: '라이프스타일 브랜드',
    contentType: '음악',
    priority: 'normal',
    receivedAt: '2025-06-28T10:45:00',
    requester: '한소희',
  },
]

// ── Revisions ────────────────────────────────────────────────────
export const ADMIN_MOCK_REVISIONS: AdminMockRevision[] = [
  {
    id: 'rev-001',
    projectId: 'proj-002',
    projectTitle: '제품 소개 영상 내레이션',
    orgName: '테크비전 주식회사',
    contentType: '보이스',
    revisionNumber: 2,
    maxRevisions: 3,
    status: 'in_progress',
    description: '3번째 문단 억양 부자연스러움. 해당 부분만 재녹음 요청.',
    requester: '박마케',
    assignee: '박서연',
    createdAt: '2025-06-26T10:30:00',
    resolvedAt: null,
  },
  {
    id: 'rev-002',
    projectId: 'proj-006',
    projectTitle: '교육 콘텐츠 내레이션',
    orgName: '에듀테크 플랫폼',
    contentType: '보이스',
    revisionNumber: 1,
    maxRevisions: 2,
    status: 'pending',
    description: '전반적으로 속도가 너무 빠릅니다. 10~15% 느리게 다시 녹음 요청드립니다.',
    requester: '정교육',
    assignee: '박서연',
    createdAt: '2025-06-27T09:00:00',
    resolvedAt: null,
  },
  {
    id: 'rev-003',
    projectId: 'proj-001',
    projectTitle: '2025 브랜드 캠페인 BGM',
    orgName: '스타트업 코리아',
    contentType: '음악',
    revisionNumber: 1,
    maxRevisions: 3,
    status: 'resolved',
    description: '도입부 5초를 더 임팩트 있게 수정 요청.',
    requester: '이담당',
    assignee: '김민준',
    createdAt: '2025-06-22T10:00:00',
    resolvedAt: '2025-06-24T15:00:00',
  },
]

// ── Organizations ────────────────────────────────────────────────
export const ADMIN_MOCK_ORGS: AdminMockOrg[] = [
  {
    id: 'org-001',
    name: '스타트업 코리아',
    plan: 'Business',
    planColor: 'blue',
    subscriptionStatus: 'active',
    activeProjects: 2,
    totalUsers: 5,
    accountManager: '최민아',
    lastRequestAt: '2025-06-20T09:00:00',
    slaRisk: false,
    monthlyUsed: 7,
    monthlyLimit: 30,
  },
  {
    id: 'org-002',
    name: '테크비전 주식회사',
    plan: 'Enterprise',
    planColor: 'purple',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 12,
    accountManager: '이지훈',
    lastRequestAt: '2025-06-15T14:00:00',
    slaRisk: true,
    monthlyUsed: 14,
    monthlyLimit: 50,
  },
  {
    id: 'org-003',
    name: '글로벌 마케팅 그룹',
    plan: 'Business',
    planColor: 'blue',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 8,
    accountManager: '최민아',
    lastRequestAt: '2025-06-25T10:00:00',
    slaRisk: false,
    monthlyUsed: 5,
    monthlyLimit: 30,
  },
  {
    id: 'org-004',
    name: '디지털 솔루션즈',
    plan: 'Business',
    planColor: 'blue',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 3,
    accountManager: null,
    lastRequestAt: '2025-06-10T11:00:00',
    slaRisk: true,
    monthlyUsed: 10,
    monthlyLimit: 10,
  },
  {
    id: 'org-005',
    name: '에듀테크 플랫폼',
    plan: 'Starter',
    planColor: 'slate',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 2,
    accountManager: '박서연',
    lastRequestAt: '2025-06-18T09:00:00',
    slaRisk: true,
    monthlyUsed: 3,
    monthlyLimit: 10,
  },
  {
    id: 'org-006',
    name: '크리에이티브 스튜디오',
    plan: 'Starter',
    planColor: 'slate',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 1,
    accountManager: null,
    lastRequestAt: '2025-06-28T08:30:00',
    slaRisk: false,
    monthlyUsed: 1,
    monthlyLimit: 10,
  },
  {
    id: 'org-007',
    name: '핀테크 스타트업',
    plan: 'Starter',
    planColor: 'slate',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 2,
    accountManager: null,
    lastRequestAt: '2025-06-28T10:00:00',
    slaRisk: false,
    monthlyUsed: 1,
    monthlyLimit: 10,
  },
  {
    id: 'org-008',
    name: '모바일 테크',
    plan: 'Business',
    planColor: 'blue',
    subscriptionStatus: 'active',
    activeProjects: 1,
    totalUsers: 4,
    accountManager: '김민준',
    lastRequestAt: '2025-06-28T09:15:00',
    slaRisk: false,
    monthlyUsed: 6,
    monthlyLimit: 30,
  },
  {
    id: 'org-009',
    name: '라이프스타일 브랜드',
    plan: 'Business',
    planColor: 'blue',
    subscriptionStatus: 'suspended',
    activeProjects: 0,
    totalUsers: 3,
    accountManager: '이지훈',
    lastRequestAt: '2025-05-20T10:00:00',
    slaRisk: false,
    monthlyUsed: 0,
    monthlyLimit: 30,
  },
]

// ── Activities ────────────────────────────────────────────────────
export const ADMIN_MOCK_ACTIVITIES: AdminMockActivity[] = [
  {
    id: 'act-001',
    action: '수정 요청 등록',
    projectTitle: '제품 소개 영상 내레이션',
    actor: '테크비전 (이담당)',
    actorType: 'org_user',
    timestamp: '2025-06-28T11:20:00',
  },
  {
    id: 'act-002',
    action: '납품 파일 업로드',
    projectTitle: '하반기 IR 발표 스크립트',
    actor: '이지훈',
    actorType: 'staff',
    timestamp: '2025-06-28T10:55:00',
  },
  {
    id: 'act-003',
    action: '고객 검토 전환',
    projectTitle: '제품 소개 영상 내레이션',
    actor: '박서연',
    actorType: 'staff',
    timestamp: '2025-06-28T10:30:00',
  },
  {
    id: 'act-004',
    action: '신규 요청 접수',
    projectTitle: '유튜브 채널 인트로 BGM',
    actor: '크리에이티브 스튜디오 (최유진)',
    actorType: 'org_user',
    timestamp: '2025-06-28T08:30:00',
  },
  {
    id: 'act-005',
    action: '제작 시작',
    projectTitle: '2025 브랜드 캠페인 BGM',
    actor: '김민준',
    actorType: 'staff',
    timestamp: '2025-06-27T15:00:00',
  },
]

// ── Staff Load ────────────────────────────────────────────────────
export const ADMIN_MOCK_STAFF_LOAD: AdminMockStaffLoad[] = [
  { name: '김민준', role: '오퍼레이터', activeProjects: 4, pendingTasks: 2, avatarInitial: '김' },
  { name: '박서연', role: '오퍼레이터', activeProjects: 5, pendingTasks: 3, avatarInitial: '박' },
  { name: '이지훈', role: '오퍼레이터', activeProjects: 3, pendingTasks: 1, avatarInitial: '이' },
  { name: '최민아', role: '매니저', activeProjects: 6, pendingTasks: 5, avatarInitial: '최' },
]

