// ================================================================
// String literal union types — schema.sql CHECK 제약조건과 1:1 대응
// PostgreSQL ENUM 미사용 원칙(R-01)과 동일하게 TypeScript enum도 미사용
// ================================================================

export type UUID = string
export type ISODateString = string // TIMESTAMPTZ
export type DateString = string // DATE (YYYY-MM-DD)
export type BillingPeriod = string // YYYY-MM

// ── Staff 역할 ──────────────────────────────────────────────────
export type StaffRole = 'super_admin' | 'admin' | 'manager' | 'operator'

// ── 조직 사용자 역할 ─────────────────────────────────────────────
export type OrgRole = 'org_owner' | 'org_admin' | 'org_member' | 'viewer'

// ── 프로젝트 상태 14개 ────────────────────────────────────────────
export type ProjectStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'PENDING_INFO'
  | 'ACCEPTED'
  | 'PLANNING'
  | 'IN_PRODUCTION'
  | 'INTERNAL_REVIEW'
  | 'CLIENT_REVIEW'
  | 'REVISION_REQUESTED'
  | 'APPROVED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'ARCHIVED'
  | 'CANCELLED'

// ── 프로젝트 우선순위 ────────────────────────────────────────────
export type ProjectPriority = 'low' | 'normal' | 'high' | 'urgent'

// ── SLA 상태 ─────────────────────────────────────────────────────
export type SlaStatus = 'NORMAL' | 'DUE_SOON' | 'OVERDUE' | 'DELIVERED'

// ── 콘텐츠 요청 상태 ─────────────────────────────────────────────
export type ContentRequestStatus = 'DRAFT' | 'SUBMITTED' | 'PENDING_INFO' | 'ACCEPTED'

// ── 구독 상태 ─────────────────────────────────────────────────────
export type SubscriptionStatus = 'active' | 'suspended' | 'expired' | 'cancelled'

// ── 사용량 한도 유형 ─────────────────────────────────────────────
export type UsageLimitType =
  | 'monthly_requests'
  | 'storage_gb'
  | 'users'
  | 'projects'
  | 'ai_credits'
  | 'downloads'
  | 'revisions'

// ── 사용량 기록 유형 ─────────────────────────────────────────────
export type UsageRecordType =
  | 'request'
  | 'storage_upload'
  | 'storage_delete'
  | 'ai_credit'
  | 'download'
  | 'revision'

// ── 파일 목적 ─────────────────────────────────────────────────────
export type FilePurpose =
  | 'output'
  | 'reference'
  | 'revision_attachment'
  | 'avatar'
  | 'prompt_asset'

// ── 폴리모픽 타입 ─────────────────────────────────────────────────
export type UploaderType = 'staff' | 'org_user'
export type AuthorType = 'staff' | 'org_user'
export type ActorType = 'staff' | 'org_user' | 'system'
export type RecipientType = 'staff' | 'org_user'
export type InvitedByType = 'staff' | 'org_user'
export type DeletedByType = 'staff' | 'org_user'

// ── 수정 요청 상태 ────────────────────────────────────────────────
export type RevisionStatus = 'pending' | 'acknowledged' | 'in_progress' | 'resolved'

// ── 지원 레벨 ─────────────────────────────────────────────────────
export type SupportLevel = 'basic' | 'priority' | 'dedicated'

// ── 콘텐츠 유형 코드 ─────────────────────────────────────────────
export type ContentTypeCode =
  | 'ai-music'
  | 'ai-voice'
  | 'ai-script'
  | 'ai-video'
  | 'ai-image'
  | (string & Record<never, never>) // extensible

// ── 구독 갱신 주기 ────────────────────────────────────────────────
export type ResetPeriod = 'monthly' | 'annual' | 'never'

// ── 스토리지 버킷 ────────────────────────────────────────────────
export type StorageBucket = 'project-files' | 'deliverables' | 'assets' | 'templates'
