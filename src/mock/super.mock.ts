// Super Admin Portal Mock Data
// Sprint 1-3용 — Supabase 연결 전 UI 검증용

export interface SuperMockOrg {
  id: string
  name: string
  plan: string
  status: 'active' | 'suspended' | 'expired'
  monthlyRequests: number
  requestLimit: number
  activeUsers: number
  joinedAt: string
  accountManager?: string
  storageUsedGB?: number
  storageLimit?: number
}

export interface SuperMockPlanUsage {
  planName: string
  orgCount: number
  color: string
}

export interface SuperMockStaffActivity {
  name: string
  role: string
  email: string
  activeProjects: number
  lastActive: string
  lastLogin?: string
  avatarInitial: string
  isActive: boolean
}

export interface SuperMockSystemAlert {
  id: string
  type: 'info' | 'warning' | 'error'
  title: string
  body: string
  createdAt: string
}

export const SUPER_MOCK_STATS = {
  totalOrgs: 24,
  activeSubscriptions: 21,
  monthlyRequests: 187,
  overLimitOrgs: 2,
  estimatedMonthlyRevenue: 12_800_000, // KRW
  staffCount: 8,
}

export const SUPER_MOCK_ORGS: SuperMockOrg[] = [
  {
    id: 'org-001',
    name: '스타트업 코리아',
    plan: 'Business',
    status: 'active',
    monthlyRequests: 28,
    requestLimit: 30,
    activeUsers: 5,
    joinedAt: '2024-08-01',
  },
  {
    id: 'org-002',
    name: '테크비전 주식회사',
    plan: 'Enterprise',
    status: 'active',
    monthlyRequests: 45,
    requestLimit: 100,
    activeUsers: 12,
    joinedAt: '2024-03-15',
  },
  {
    id: 'org-003',
    name: '디지털 솔루션즈',
    plan: 'Starter',
    status: 'active',
    monthlyRequests: 11,
    requestLimit: 10,
    activeUsers: 3,
    joinedAt: '2025-01-10',
  },
  {
    id: 'org-004',
    name: '크리에이티브 에이전시',
    plan: 'Business',
    status: 'suspended',
    monthlyRequests: 0,
    requestLimit: 30,
    activeUsers: 0,
    joinedAt: '2024-11-01',
  },
  {
    id: 'org-005',
    name: '글로벌 마케팅 그룹',
    plan: 'Enterprise',
    status: 'active',
    monthlyRequests: 62,
    requestLimit: 100,
    activeUsers: 8,
    joinedAt: '2023-12-01',
  },
]

export const SUPER_MOCK_PLAN_USAGE: SuperMockPlanUsage[] = [
  { planName: 'Starter', orgCount: 8, color: 'bg-slate-400' },
  { planName: 'Business', orgCount: 11, color: 'bg-primary-500' },
  { planName: 'Enterprise', orgCount: 5, color: 'bg-secondary-500' },
]

export const SUPER_MOCK_STAFF: SuperMockStaffActivity[] = [
  { name: '김민준', email: 'minjun@baikal.ai', role: '오퍼레이터', activeProjects: 4, lastActive: '방금', avatarInitial: '김', isActive: true },
  { name: '박서연', email: 'seoyeon@baikal.ai', role: '오퍼레이터', activeProjects: 5, lastActive: '10분 전', avatarInitial: '박', isActive: true },
  { name: '이지훈', email: 'jihoon@baikal.ai', role: '오퍼레이터', activeProjects: 3, lastActive: '1시간 전', avatarInitial: '이', isActive: true },
  { name: '최민아', email: 'mina@baikal.ai', role: '매니저', activeProjects: 6, lastActive: '방금', avatarInitial: '최', isActive: true },
  { name: '정수현', email: 'suhyun@baikal.ai', role: '매니저', activeProjects: 5, lastActive: '30분 전', avatarInitial: '정', isActive: true },
  { name: '홍길동', email: 'gildong@baikal.ai', role: '어드민', activeProjects: 0, lastActive: '3시간 전', avatarInitial: '홍', isActive: true },
]

export const SUPER_MOCK_ALERTS: SuperMockSystemAlert[] = [
  {
    id: 'alert-001',
    type: 'warning',
    title: '사용량 한도 초과',
    body: '디지털 솔루션즈가 이번 달 한도(10회)를 초과했습니다',
    createdAt: '2025-06-28T09:00:00',
  },
  {
    id: 'alert-002',
    type: 'warning',
    title: '구독 만료 임박',
    body: '크리에이티브 에이전시의 구독이 7일 후 만료됩니다',
    createdAt: '2025-06-27T12:00:00',
  },
  {
    id: 'alert-003',
    type: 'info',
    title: '신규 조직 가입',
    body: '모바일 테크(Starter)가 새로 가입했습니다',
    createdAt: '2025-06-27T10:30:00',
  },
]

// ============================================================
// Sprint 3 확장 Mock 데이터
// ============================================================

// 요금제 mock
export interface SuperMockPlan {
  id: string
  name: string
  priceMonthly: number // KRW
  priceAnnual: number
  requestLimit: number
  storageGB: number
  maxUsers: number
  maxRevisions: number
  features: string[]
  isActive: boolean
  subscriberCount: number
}

export const SUPER_MOCK_PLANS: SuperMockPlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter',
    priceMonthly: 99_000,
    priceAnnual: 990_000,
    requestLimit: 10,
    storageGB: 10,
    maxUsers: 3,
    maxRevisions: 2,
    features: ['AI 음악 생성', 'AI 보이스오버', '기본 지원'],
    isActive: true,
    subscriberCount: 8,
  },
  {
    id: 'plan-business',
    name: 'Business',
    priceMonthly: 299_000,
    priceAnnual: 2_990_000,
    requestLimit: 30,
    storageGB: 50,
    maxUsers: 10,
    maxRevisions: 5,
    features: ['AI 음악 생성', 'AI 보이스오버', 'AI 스크립트', '우선 지원', 'SLA 보장'],
    isActive: true,
    subscriberCount: 11,
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    priceMonthly: 790_000,
    priceAnnual: 7_900_000,
    requestLimit: 100,
    storageGB: 200,
    maxUsers: 9999,
    maxRevisions: 9999,
    features: ['모든 콘텐츠 유형', '무제한 사용자', '전담 매니저', '커스텀 SLA', '전화 지원'],
    isActive: true,
    subscriberCount: 5,
  },
  {
    id: 'plan-trial',
    name: 'Free Trial',
    priceMonthly: 0,
    priceAnnual: 0,
    requestLimit: 3,
    storageGB: 2,
    maxUsers: 2,
    maxRevisions: 1,
    features: ['AI 음악 생성', '이메일 지원'],
    isActive: false,
    subscriberCount: 0,
  },
]

// 구독 mock
export interface SuperMockSubscription {
  id: string
  orgId: string
  orgName: string
  plan: string
  status: 'active' | 'suspended' | 'expired' | 'trial'
  startedAt: string
  expiresAt: string
  customRequestLimit?: number
  billingCycle: 'monthly' | 'annual'
  amount: number
}

export const SUPER_MOCK_SUBSCRIPTIONS: SuperMockSubscription[] = [
  {
    id: 'sub-001',
    orgId: 'org-001',
    orgName: '스타트업 코리아',
    plan: 'Business',
    status: 'active',
    startedAt: '2024-08-01',
    expiresAt: '2025-08-01',
    billingCycle: 'annual',
    amount: 2_990_000,
  },
  {
    id: 'sub-002',
    orgId: 'org-002',
    orgName: '테크비전 주식회사',
    plan: 'Enterprise',
    status: 'active',
    startedAt: '2024-03-15',
    expiresAt: '2025-03-15',
    customRequestLimit: 150,
    billingCycle: 'annual',
    amount: 7_900_000,
  },
  {
    id: 'sub-003',
    orgId: 'org-003',
    orgName: '디지털 솔루션즈',
    plan: 'Starter',
    status: 'active',
    startedAt: '2025-01-10',
    expiresAt: '2025-07-10',
    billingCycle: 'monthly',
    amount: 99_000,
  },
  {
    id: 'sub-004',
    orgId: 'org-004',
    orgName: '크리에이티브 에이전시',
    plan: 'Business',
    status: 'suspended',
    startedAt: '2024-11-01',
    expiresAt: '2025-07-05',
    billingCycle: 'monthly',
    amount: 299_000,
  },
  {
    id: 'sub-005',
    orgId: 'org-005',
    orgName: '글로벌 마케팅 그룹',
    plan: 'Enterprise',
    status: 'active',
    startedAt: '2023-12-01',
    expiresAt: '2025-12-01',
    billingCycle: 'annual',
    amount: 7_900_000,
  },
  {
    id: 'sub-006',
    orgId: 'org-006',
    orgName: '미디어 크리에이티브',
    plan: 'Business',
    status: 'expired',
    startedAt: '2024-01-01',
    expiresAt: '2025-01-01',
    billingCycle: 'annual',
    amount: 2_990_000,
  },
]

// 스태프 mock (확장)
export interface SuperMockStaff {
  id: string
  name: string
  email: string
  role: 'super_admin' | 'admin' | 'manager' | 'operator'
  activeProjects: number
  lastLogin: string
  joinedAt: string
  isActive: boolean
  avatarInitial: string
}

export const SUPER_MOCK_STAFF_LIST: SuperMockStaff[] = [
  {
    id: 'staff-001',
    name: '김민준',
    email: 'minjun@baikal.ai',
    role: 'operator',
    activeProjects: 4,
    lastLogin: '2025-06-28T09:00:00',
    joinedAt: '2024-03-01',
    isActive: true,
    avatarInitial: '김',
  },
  {
    id: 'staff-002',
    name: '박서연',
    email: 'seoyeon@baikal.ai',
    role: 'operator',
    activeProjects: 5,
    lastLogin: '2025-06-28T08:50:00',
    joinedAt: '2024-05-15',
    isActive: true,
    avatarInitial: '박',
  },
  {
    id: 'staff-003',
    name: '이지훈',
    email: 'jihoon@baikal.ai',
    role: 'operator',
    activeProjects: 3,
    lastLogin: '2025-06-28T07:30:00',
    joinedAt: '2024-07-01',
    isActive: true,
    avatarInitial: '이',
  },
  {
    id: 'staff-004',
    name: '최민아',
    email: 'mina@baikal.ai',
    role: 'manager',
    activeProjects: 6,
    lastLogin: '2025-06-28T09:10:00',
    joinedAt: '2023-11-01',
    isActive: true,
    avatarInitial: '최',
  },
  {
    id: 'staff-005',
    name: '정수현',
    email: 'suhyun@baikal.ai',
    role: 'manager',
    activeProjects: 5,
    lastLogin: '2025-06-28T08:20:00',
    joinedAt: '2024-01-15',
    isActive: true,
    avatarInitial: '정',
  },
  {
    id: 'staff-006',
    name: '홍길동',
    email: 'gildong@baikal.ai',
    role: 'admin',
    activeProjects: 0,
    lastLogin: '2025-06-28T06:00:00',
    joinedAt: '2023-06-01',
    isActive: true,
    avatarInitial: '홍',
  },
  {
    id: 'staff-007',
    name: '강민호',
    email: 'minho@baikal.ai',
    role: 'operator',
    activeProjects: 0,
    lastLogin: '2025-06-20T11:00:00',
    joinedAt: '2024-09-01',
    isActive: false,
    avatarInitial: '강',
  },
  {
    id: 'staff-008',
    name: '어드민',
    email: 'admin@baikal.ai',
    role: 'super_admin',
    activeProjects: 0,
    lastLogin: '2025-06-28T09:00:00',
    joinedAt: '2023-01-01',
    isActive: true,
    avatarInitial: '어',
  },
]

// 사용량 mock (org별)
export interface SuperMockOrgUsage {
  orgId: string
  orgName: string
  plan: string
  period: string // 'YYYY-MM'
  requestsUsed: number
  requestLimit: number
  storageUsedGB: number
  storageLimit: number
  activeUsers: number
  maxUsers: number
}

export const SUPER_MOCK_USAGE: SuperMockOrgUsage[] = [
  {
    orgId: 'org-001', orgName: '스타트업 코리아', plan: 'Business', period: '2025-06',
    requestsUsed: 28, requestLimit: 30, storageUsedGB: 18.2, storageLimit: 50, activeUsers: 5, maxUsers: 10,
  },
  {
    orgId: 'org-002', orgName: '테크비전 주식회사', plan: 'Enterprise', period: '2025-06',
    requestsUsed: 45, requestLimit: 150, storageUsedGB: 82.5, storageLimit: 200, activeUsers: 12, maxUsers: 9999,
  },
  {
    orgId: 'org-003', orgName: '디지털 솔루션즈', plan: 'Starter', period: '2025-06',
    requestsUsed: 11, requestLimit: 10, storageUsedGB: 6.8, storageLimit: 10, activeUsers: 3, maxUsers: 3,
  },
  {
    orgId: 'org-004', orgName: '크리에이티브 에이전시', plan: 'Business', period: '2025-06',
    requestsUsed: 0, requestLimit: 30, storageUsedGB: 12.1, storageLimit: 50, activeUsers: 0, maxUsers: 10,
  },
  {
    orgId: 'org-005', orgName: '글로벌 마케팅 그룹', plan: 'Enterprise', period: '2025-06',
    requestsUsed: 62, requestLimit: 100, storageUsedGB: 105.3, storageLimit: 200, activeUsers: 8, maxUsers: 9999,
  },
]

// 활동 로그 mock
export type SuperActivityAction =
  | 'org.created'
  | 'org.suspended'
  | 'org.unsuspended'
  | 'subscription.created'
  | 'subscription.cancelled'
  | 'staff.invited'
  | 'staff.removed'
  | 'plan.updated'
  | 'project.assigned'
  | 'user.login'

export interface SuperMockActivityLog {
  id: string
  action: SuperActivityAction
  actor: string
  actorRole: string
  target: string
  detail?: string
  createdAt: string
}

export const SUPER_MOCK_ACTIVITY_LOGS: SuperMockActivityLog[] = [
  {
    id: 'log-001', action: 'org.created', actor: '홍길동', actorRole: 'admin',
    target: '스타트업 코리아', detail: 'Business 플랜으로 신규 가입', createdAt: '2025-06-28T09:15:00',
  },
  {
    id: 'log-002', action: 'subscription.created', actor: '어드민', actorRole: 'super_admin',
    target: '테크비전 주식회사', detail: 'Enterprise 구독 갱신 (1년)', createdAt: '2025-06-27T15:30:00',
  },
  {
    id: 'log-003', action: 'org.suspended', actor: '홍길동', actorRole: 'admin',
    target: '크리에이티브 에이전시', detail: '결제 미납으로 구독 정지', createdAt: '2025-06-27T12:00:00',
  },
  {
    id: 'log-004', action: 'plan.updated', actor: '어드민', actorRole: 'super_admin',
    target: 'Business 플랜', detail: '월 요청 한도 30→40으로 변경', createdAt: '2025-06-26T11:20:00',
  },
  {
    id: 'log-005', action: 'staff.invited', actor: '어드민', actorRole: 'super_admin',
    target: '강민호', detail: 'operator 역할로 초대', createdAt: '2025-06-25T09:00:00',
  },
  {
    id: 'log-006', action: 'project.assigned', actor: '최민아', actorRole: 'manager',
    target: '김민준', detail: '[AI Music] 광고 BGM 프로젝트 배정', createdAt: '2025-06-25T08:40:00',
  },
  {
    id: 'log-007', action: 'subscription.cancelled', actor: '홍길동', actorRole: 'admin',
    target: '미디어 크리에이티브', detail: '고객 요청으로 구독 해지', createdAt: '2025-06-24T16:50:00',
  },
  {
    id: 'log-008', action: 'user.login', actor: '어드민', actorRole: 'super_admin',
    target: '시스템', createdAt: '2025-06-28T09:00:00',
  },
  {
    id: 'log-009', action: 'org.unsuspended', actor: '어드민', actorRole: 'super_admin',
    target: '디지털 솔루션즈', detail: '결제 완료 후 구독 복원', createdAt: '2025-06-23T13:00:00',
  },
  {
    id: 'log-010', action: 'staff.removed', actor: '어드민', actorRole: 'super_admin',
    target: '강민호', detail: '계정 비활성화 처리', createdAt: '2025-06-21T10:00:00',
  },
]

// 시스템 설정 mock
export interface SuperMockSetting {
  key: string
  label: string
  value: string
  description: string
  type: 'text' | 'number' | 'toggle' | 'select'
  group: string
  options?: string[]
}

export const SUPER_MOCK_SETTINGS: SuperMockSetting[] = [
  {
    key: 'platform.name', label: '플랫폼 이름', value: 'BAIKAL AI Content Studio', type: 'text',
    description: '시스템 전반에 표시되는 플랫폼 이름', group: '일반',
  },
  {
    key: 'platform.support_email', label: '지원 이메일', value: 'support@baikal.ai', type: 'text',
    description: '고객 지원 문의 이메일', group: '일반',
  },
  {
    key: 'platform.default_sla_days', label: '기본 SLA 일수', value: '3', type: 'number',
    description: '프로젝트 기본 SLA (영업일)', group: '프로젝트',
  },
  {
    key: 'platform.max_file_size_mb', label: '최대 파일 크기 (MB)', value: '500', type: 'number',
    description: '업로드 가능한 최대 파일 크기', group: '파일',
  },
  {
    key: 'platform.allowed_file_types', label: '허용 파일 형식', value: 'mp3,wav,mp4,pdf,docx', type: 'text',
    description: '쉼표로 구분된 허용 확장자 목록', group: '파일',
  },
  {
    key: 'notification.new_request', label: '신규 요청 알림', value: 'true', type: 'toggle',
    description: '신규 프로젝트 요청 시 Staff에 이메일 발송', group: '알림',
  },
  {
    key: 'notification.sla_warning_days', label: 'SLA 경고 기준 (일)', value: '1', type: 'number',
    description: '마감 n일 전부터 SLA 경고 표시', group: '알림',
  },
  {
    key: 'billing.currency', label: '결제 통화', value: 'KRW', type: 'select',
    description: '결제에 사용할 기본 통화', group: '결제', options: ['KRW', 'USD', 'JPY'],
  },
  {
    key: 'billing.tax_rate', label: '세율 (%)', value: '10', type: 'number',
    description: '부가세 포함 세율', group: '결제',
  },
]

// SUPER_MOCK_ORGS 확장 (기존 인터페이스에 추가 필드 적용)
export const SUPER_MOCK_ORGS_EXTENDED = [
  {
    id: 'org-001', name: '스타트업 코리아', plan: 'Business', status: 'active' as const,
    monthlyRequests: 28, requestLimit: 30, activeUsers: 5, joinedAt: '2024-08-01',
    accountManager: '최민아', storageUsedGB: 18.2, storageLimit: 50,
  },
  {
    id: 'org-002', name: '테크비전 주식회사', plan: 'Enterprise', status: 'active' as const,
    monthlyRequests: 45, requestLimit: 150, activeUsers: 12, joinedAt: '2024-03-15',
    accountManager: '정수현', storageUsedGB: 82.5, storageLimit: 200,
  },
  {
    id: 'org-003', name: '디지털 솔루션즈', plan: 'Starter', status: 'active' as const,
    monthlyRequests: 11, requestLimit: 10, activeUsers: 3, joinedAt: '2025-01-10',
    accountManager: '김민준', storageUsedGB: 6.8, storageLimit: 10,
  },
  {
    id: 'org-004', name: '크리에이티브 에이전시', plan: 'Business', status: 'suspended' as const,
    monthlyRequests: 0, requestLimit: 30, activeUsers: 0, joinedAt: '2024-11-01',
    accountManager: '박서연', storageUsedGB: 12.1, storageLimit: 50,
  },
  {
    id: 'org-005', name: '글로벌 마케팅 그룹', plan: 'Enterprise', status: 'active' as const,
    monthlyRequests: 62, requestLimit: 100, activeUsers: 8, joinedAt: '2023-12-01',
    accountManager: '정수현', storageUsedGB: 105.3, storageLimit: 200,
  },
  {
    id: 'org-006', name: '미디어 크리에이티브', plan: 'Business', status: 'expired' as const,
    monthlyRequests: 0, requestLimit: 30, activeUsers: 0, joinedAt: '2024-01-01',
    accountManager: '김민준', storageUsedGB: 8.5, storageLimit: 50,
  },
]
