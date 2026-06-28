# BAIKAL AI Content Studio — Frontend Development Plan

> **Version 1.0** | 작성일: 2026-06-28
> DB 스키마(supabase/schema.sql) 완성 기준 | 코드 작성 착수 전 설계 문서
> 기술 스택: Vite + React + TypeScript + TailwindCSS + React Router + TanStack Query + Supabase

---

## 목차

1. [TypeScript 타입 설계](#1-typescript-타입-설계)
2. [프로젝트 폴더 구조](#2-프로젝트-폴더-구조)
3. [라우팅 구조](#3-라우팅-구조)
4. [인증 구조](#4-인증-구조)
5. [권한별 접근 제어 구조](#5-권한별-접근-제어-구조)
6. [Client Portal 화면 목록](#6-client-portal-화면-목록)
7. [Admin Portal 화면 목록](#7-admin-portal-화면-목록)
8. [Super Admin Portal 화면 목록](#8-super-admin-portal-화면-목록)
9. [공통 컴포넌트 목록](#9-공통-컴포넌트-목록)
10. [개발 우선순위](#10-개발-우선순위)

---

## 1. TypeScript 타입 설계

> 파일 위치: `src/types/database.ts`
> schema.sql 20개 테이블을 100% 반영. TypeScript `enum` 미사용 — string literal union만 사용.

### 1-1. 공용 Primitive 타입

```typescript
// ─── 기본 ID 타입 ───────────────────────────────────────────────
export type UUID = string;
export type ISODateString = string;    // TIMESTAMPTZ → string (ISO 8601)
export type DateString = string;       // DATE → string (YYYY-MM-DD)
export type BillingPeriod = string;    // YYYY-MM

// ─── Staff 역할 ─────────────────────────────────────────────────
export type StaffRole = 'super_admin' | 'admin' | 'manager' | 'operator';

// ─── 조직 사용자 역할 ────────────────────────────────────────────
export type OrgRole = 'org_owner' | 'org_admin' | 'org_member' | 'viewer';

// ─── 프로젝트 상태 14개 ──────────────────────────────────────────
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
  | 'CANCELLED';

// ─── 프로젝트 우선순위 ───────────────────────────────────────────
export type ProjectPriority = 'low' | 'normal' | 'high' | 'urgent';

// ─── SLA 상태 ────────────────────────────────────────────────────
export type SlaStatus = 'NORMAL' | 'DUE_SOON' | 'OVERDUE' | 'DELIVERED';

// ─── 콘텐츠 요청 상태 ────────────────────────────────────────────
export type ContentRequestStatus = 'DRAFT' | 'SUBMITTED' | 'PENDING_INFO' | 'ACCEPTED';

// ─── 구독 상태 ───────────────────────────────────────────────────
export type SubscriptionStatus = 'active' | 'suspended' | 'expired' | 'cancelled';

// ─── 사용량 한도 유형 ────────────────────────────────────────────
export type UsageLimitType =
  | 'monthly_requests'
  | 'storage_gb'
  | 'users'
  | 'projects'
  | 'ai_credits'
  | 'downloads'
  | 'revisions';

// ─── 사용량 기록 유형 ────────────────────────────────────────────
export type UsageRecordType =
  | 'request'
  | 'storage_upload'
  | 'storage_delete'
  | 'ai_credit'
  | 'download'
  | 'revision';

// ─── 파일 목적 ───────────────────────────────────────────────────
export type FilePurpose =
  | 'output'
  | 'reference'
  | 'revision_attachment'
  | 'avatar'
  | 'prompt_asset';

// ─── 업로더 타입 (폴리모픽) ─────────────────────────────────────
export type UploaderType = 'staff' | 'org_user';
export type AuthorType   = 'staff' | 'org_user';
export type ActorType    = 'staff' | 'org_user' | 'system';
export type RecipientType = 'staff' | 'org_user';
export type InvitedByType = 'staff' | 'org_user';

// ─── 수정 요청 상태 ──────────────────────────────────────────────
export type RevisionStatus = 'pending' | 'acknowledged' | 'in_progress' | 'resolved';

// ─── 지원 레벨 ───────────────────────────────────────────────────
export type SupportLevel = 'basic' | 'priority' | 'dedicated';

// ─── 콘텐츠 유형 코드 ────────────────────────────────────────────
export type ContentTypeCode = 'ai-music' | 'ai-voice' | 'ai-script' | 'ai-video' | 'ai-image' | string;
```

### 1-2. 테이블별 Row 타입 (20개)

```typescript
// ================================================================
// 1. settings
// ================================================================
export interface Settings {
  key: string;
  value: unknown;           // JSONB
  description: string | null;
  is_public: boolean;
  updated_by: UUID | null;  // staff_users.id
  updated_at: ISODateString;
}

// ================================================================
// 2. staff_users
// ================================================================
export interface StaffUser {
  id: UUID;                 // = auth.users.id
  email: string;
  full_name: string;
  avatar_url: string | null;
  staff_role: StaffRole;
  specialty_types: string[];
  phone: string | null;
  timezone: string;
  is_active: boolean;
  mfa_enabled: boolean;
  last_login_at: ISODateString | null;
  deleted_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 3. plans
// ================================================================
export interface Plan {
  id: UUID;
  plan_code: string;
  plan_name: string;
  plan_name_ko: string;
  description: string | null;
  monthly_price_krw: number;
  annual_price_krw: number;
  monthly_requests: number;
  storage_gb: number;
  max_users: number;
  max_concurrent_projects: number;
  ai_credits_monthly: number;
  max_downloads_per_file: number;
  default_max_revisions: number;
  sla_delivery_days: number;
  support_level: SupportLevel;
  is_public: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 4. content_types
// ================================================================
export interface ContentType {
  type_code: ContentTypeCode;
  type_name: string;
  type_name_en: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  is_coming_soon: boolean;
  request_form_schema: RequestFormSchema;
  metadata_schema: MetadataSchema;
  output_formats: string[];
  default_max_revisions: number;
  estimated_turnaround_days: number | null;
  sort_order: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// request_form_schema 내부 구조
export interface RequestFormSchema {
  sections: FormSection[];
}

export interface FormSection {
  key: string;
  title: string;
  fields: FormField[];
}

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'multi-select' | 'radio' | 'boolean' | 'file';
  required: boolean;
  options?: FormFieldOption[];
  default?: unknown;
  min?: number;
  max?: number;
  placeholder?: string;
  helper_text?: string;
  conditional?: { field: string; value: unknown };
}

export interface FormFieldOption {
  value: string;
  label: string;
}

export interface MetadataSchema {
  fields: MetadataField[];
}

export interface MetadataField {
  key: string;
  label: string;
  type: 'integer' | 'string' | 'boolean' | 'number' | 'array';
  unit?: string;
}

// ================================================================
// 5. organizations
// ================================================================
export interface Organization {
  id: UUID;
  name: string;
  slug: string;
  business_type: string | null;
  logo_url: string | null;
  account_manager_id: UUID | null;
  primary_contact_name: string | null;
  primary_contact_email: string | null;
  primary_contact_phone: string | null;
  is_active: boolean;
  notes: string | null;         // 운영팀 내부 메모 — 고객 미노출
  deleted_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 6. org_subscriptions
// ================================================================
export interface OrgSubscription {
  id: UUID;
  organization_id: UUID;
  plan_id: UUID;
  status: SubscriptionStatus;
  started_at: ISODateString;
  expires_at: ISODateString | null;
  custom_monthly_requests: number | null;
  custom_max_revisions: number | null;
  custom_storage_gb: number | null;
  custom_max_users: number | null;
  notes: string | null;
  created_by: UUID | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 7. usage_limits
// ================================================================
export interface UsageLimit {
  id: UUID;
  organization_id: UUID;
  subscription_id: UUID;
  limit_type: UsageLimitType;
  limit_value: number;          // -1 = 무제한
  reset_period: 'monthly' | 'annual' | 'never';
  effective_from: ISODateString;
  effective_until: ISODateString | null;
  created_at: ISODateString;
}

// ================================================================
// 8. organization_users
// ================================================================
export interface OrganizationUser {
  id: UUID;                     // = auth.users.id
  organization_id: UUID;
  email: string;
  full_name: string;
  avatar_url: string | null;
  org_role: OrgRole;
  invited_by: UUID | null;
  invited_by_type: InvitedByType | null;
  invited_at: ISODateString | null;
  joined_at: ISODateString | null;
  is_active: boolean;
  last_login_at: ISODateString | null;
  deleted_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 9. projects
// ================================================================
export interface Project {
  id: UUID;
  organization_id: UUID;
  requester_id: UUID;
  content_type_id: ContentTypeCode;
  primary_assignee_id: UUID | null;

  title: string;
  status: ProjectStatus;
  priority: ProjectPriority;

  // SLA
  requested_due_date: DateString | null;
  estimated_delivery_date: DateString | null;
  promised_delivery_date: DateString | null;
  delivered_at: ISODateString | null;
  completed_at: ISODateString | null;
  sla_status: SlaStatus;

  // 수정
  current_revision_count: number;
  max_revisions: number;

  final_version_id: UUID | null;

  cancelled_at: ISODateString | null;
  cancelled_by: UUID | null;
  cancellation_reason: string | null;

  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 10. content_requests
// ================================================================
export interface ContentRequest {
  id: UUID;
  project_id: UUID;
  content_type_id: ContentTypeCode;
  submitted_by: UUID;

  status: ContentRequestStatus;
  draft_data: Record<string, unknown>;
  autosaved_at: ISODateString | null;

  brief_data: Record<string, unknown>;
  additional_info: string | null;
  submitted_at: ISODateString | null;

  version: number;

  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 11. content_outputs
// ================================================================
export interface ContentOutput {
  id: UUID;
  project_id: UUID;
  request_id: UUID;
  output_number: number;
  title: string | null;
  description: string | null;
  created_by: UUID;
  is_final: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 12. content_versions
// ================================================================
export interface ContentVersion {
  id: UUID;
  output_id: UUID;
  project_id: UUID;
  version_number: number;
  label: string | null;
  notes: string | null;
  uploaded_by: UUID;
  is_published: boolean;
  published_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 13. files
// ================================================================
export interface File {
  id: UUID;
  organization_id: UUID;

  uploaded_by: UUID;
  uploader_type: UploaderType;

  file_purpose: FilePurpose;
  content_version_id: UUID | null;
  content_request_id: UUID | null;

  file_name: string;
  storage_path: string;
  storage_bucket: string;
  file_size_bytes: number;
  mime_type: string;

  file_metadata: FileMetadata;

  is_final_deliverable: boolean;
  is_published: boolean;
  published_at: ISODateString | null;

  expires_at: ISODateString | null;

  is_deleted: boolean;
  deleted_at: ISODateString | null;
  deleted_by: UUID | null;
  deleted_by_type: UploaderType | null;

  created_at: ISODateString;
  updated_at: ISODateString;
}

// file_metadata JSONB 타입 (콘텐츠 유형별)
export type FileMetadata =
  | MusicFileMetadata
  | VoiceFileMetadata
  | ScriptFileMetadata
  | Record<string, unknown>;

export interface MusicFileMetadata {
  duration_seconds?: number;
  bpm?: number;
  key?: string;
  sample_rate?: number;
  bit_depth?: number;
  format?: string;
  mood_tags?: string[];
}

export interface VoiceFileMetadata {
  duration_seconds?: number;
  language?: string;
  voice_gender?: string;
  voice_age_range?: string;
  speaking_speed?: string;
  tone?: string;
  format?: string;
  sample_rate?: number;
}

export interface ScriptFileMetadata {
  word_count?: number;
  page_count?: number;
  language?: string;
  format?: string;
  line_count?: number;
}

// ================================================================
// 14. usage_records
// ================================================================
export interface UsageRecord {
  id: UUID;
  organization_id: UUID;
  plan_id: UUID | null;
  usage_type: UsageRecordType;
  usage_amount: number;
  billing_period: BillingPeriod;
  related_project_id: UUID | null;
  related_file_id: UUID | null;
  metadata: Record<string, unknown>;
  recorded_at: ISODateString;
  created_at: ISODateString;
}

// ================================================================
// 15. revision_requests
// ================================================================
export interface RevisionRequest {
  id: UUID;
  project_id: UUID;
  version_id: UUID;
  requested_by: UUID;
  revision_number: number;
  description: string;
  status: RevisionStatus;
  acknowledged_by: UUID | null;
  acknowledged_at: ISODateString | null;
  resolved_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 16. revision_attachments
// ================================================================
export interface RevisionAttachment {
  id: UUID;
  revision_request_id: UUID;
  file_id: UUID;
  sort_order: number;
  created_at: ISODateString;
}

// ================================================================
// 17. comments
// ================================================================
export interface Comment {
  id: UUID;
  project_id: UUID;
  author_id: UUID;
  author_type: AuthorType;
  parent_id: UUID | null;
  body: string;
  is_internal: boolean;     // true: 운영팀 내부 메모
  is_edited: boolean;
  deleted_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ================================================================
// 18. activity_logs
// ================================================================
export interface ActivityLog {
  id: UUID;
  actor_id: UUID | null;
  actor_type: ActorType;
  action_code: string;
  action_category: string | null;
  resource_type: string | null;
  resource_id: UUID | null;
  organization_id: UUID | null;
  project_id: UUID | null;
  before_state: Record<string, unknown> | null;
  after_state: Record<string, unknown> | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: ISODateString;
}

// ================================================================
// 19. notifications
// ================================================================
export interface Notification {
  id: UUID;
  recipient_id: UUID;
  recipient_type: RecipientType;
  notification_type: string;
  title: string;
  body: string;
  action_url: string | null;
  related_project_id: UUID | null;
  is_read: boolean;
  read_at: ISODateString | null;
  email_sent: boolean;
  email_sent_at: ISODateString | null;
  deleted_at: ISODateString | null;
  created_at: ISODateString;
}

// ================================================================
// 20. prompt_templates
// ================================================================
export interface PromptTemplate {
  id: UUID;
  content_type_id: ContentTypeCode;
  name: string;
  description: string | null;
  prompt_body: string;
  variables: PromptVariable[];
  is_active: boolean;
  version: number;
  created_by: UUID | null;
  deleted_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface PromptVariable {
  key: string;
  label: string;
}
```

### 1-3. Auth / Session 타입

```typescript
// ─── JWT Custom Claims (Supabase Auth Hook으로 주입) ───────────
export interface JwtCustomClaims {
  user_type: 'staff' | 'org_user';
  // staff인 경우
  staff_role?: StaffRole;
  // org_user인 경우
  org_role?: OrgRole;
  organization_id?: UUID;
}

// ─── 앱 세션 (AuthContext에서 사용) ────────────────────────────
export type AppUser =
  | { userType: 'staff';    staffUser: StaffUser;       staffRole: StaffRole }
  | { userType: 'org_user'; orgUser: OrganizationUser; orgRole: OrgRole; organizationId: UUID };

// ─── 로그인 직후 리다이렉트 결정에 사용 ──────────────────────────
export type PortalType = 'super' | 'admin' | 'portal';

export function resolvePortal(user: AppUser): PortalType {
  if (user.userType === 'org_user') return 'portal';
  if (user.staffRole === 'super_admin' || user.staffRole === 'admin') return 'super';
  return 'admin';
}
```

### 1-4. API 응답 / Query 타입

```typescript
// ─── 공통 응답 래퍼 ─────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ─── 프로젝트 목록 JOIN 타입 (TanStack Query에서 사용) ──────────
export interface ProjectListItem extends Project {
  organization: Pick<Organization, 'id' | 'name' | 'slug' | 'logo_url'>;
  content_type: Pick<ContentType, 'type_code' | 'type_name' | 'type_name_en' | 'icon'>;
  primary_assignee: Pick<StaffUser, 'id' | 'full_name' | 'avatar_url'> | null;
  requester: Pick<OrganizationUser, 'id' | 'full_name' | 'avatar_url'>;
}

// ─── 프로젝트 상세 (모든 관련 데이터 포함) ──────────────────────
export interface ProjectDetail extends Project {
  organization: Organization;
  content_type: ContentType;
  primary_assignee: StaffUser | null;
  requester: OrganizationUser;
  latest_request: ContentRequest | null;
  outputs: ContentOutputWithVersions[];
  unread_comment_count: number;
  pending_revision_count: number;
}

export interface ContentOutputWithVersions extends ContentOutput {
  versions: ContentVersionWithFiles[];
}

export interface ContentVersionWithFiles extends ContentVersion {
  files: File[];
}
```

---

## 2. 프로젝트 폴더 구조

```
c:\baikal-ai-content-studio\
├── supabase/
│   ├── schema.sql          ← 완성
│   └── rls.sql             ← 예정
│
├── src/
│   ├── main.tsx
│   ├── App.tsx             ← 라우터 최상위
│   ├── vite-env.d.ts
│   │
│   ├── lib/                ← 외부 라이브러리 설정
│   │   ├── supabase.ts     ← Supabase 클라이언트 초기화
│   │   └── queryClient.ts  ← TanStack Query 클라이언트 설정
│   │
│   ├── types/              ← TypeScript 타입 정의
│   │   ├── database.ts     ← 섹션 1 전체 내용 (DB 기반 타입)
│   │   └── index.ts        ← 타입 re-export
│   │
│   ├── constants/          ← 앱 전역 상수
│   │   ├── status.ts       ← PROJECT_STATUS_LABELS, STATUS_COLORS 등
│   │   ├── routes.ts       ← 라우트 경로 상수
│   │   └── permissions.ts  ← 권한 체크 상수 및 헬퍼
│   │
│   ├── hooks/              ← 전역 공통 훅
│   │   ├── useAuth.ts      ← 현재 인증 사용자 반환
│   │   ├── usePermission.ts← 권한 체크 훅
│   │   └── useNotifications.ts
│   │
│   ├── contexts/           ← React Context
│   │   └── AuthContext.tsx ← AppUser, JwtCustomClaims 관리
│   │
│   ├── components/         ← 공통 재사용 컴포넌트 (섹션 9)
│   │   ├── ui/             ← 기본 UI 원자 컴포넌트
│   │   ├── layout/         ← 레이아웃 컴포넌트
│   │   ├── data/           ← 데이터 표시 컴포넌트
│   │   └── feedback/       ← 상태/피드백 컴포넌트
│   │
│   ├── features/           ← 기능별 모듈 (핵심 아키텍처)
│   │   ├── auth/
│   │   │   ├── api/        ← Supabase Auth API 호출
│   │   │   ├── components/ ← LoginForm, PasswordResetForm 등
│   │   │   └── hooks/      ← useSignIn, useSignOut 등
│   │   │
│   │   ├── projects/
│   │   │   ├── api/        ← projects 테이블 CRUD
│   │   │   ├── components/ ← ProjectCard, ProjectStatusBadge, ProjectTimeline 등
│   │   │   └── hooks/      ← useProject, useProjectList, useProjectStatus 등
│   │   │
│   │   ├── content-requests/
│   │   │   ├── api/
│   │   │   ├── components/ ← DynamicBriefForm, DraftSaveBanner 등
│   │   │   └── hooks/      ← useDraftAutosave, useSubmitRequest 등
│   │   │
│   │   ├── content-outputs/
│   │   │   ├── api/
│   │   │   ├── components/ ← OutputCard, VersionList, FileUploader 등
│   │   │   └── hooks/
│   │   │
│   │   ├── files/
│   │   │   ├── api/        ← files 테이블 + Supabase Storage
│   │   │   ├── components/ ← FileCard, SignedDownloadButton, FilePreview 등
│   │   │   └── hooks/      ← useSignedUrl, useFileUpload 등
│   │   │
│   │   ├── revisions/
│   │   │   ├── api/
│   │   │   ├── components/ ← RevisionRequestForm, RevisionTimeline 등
│   │   │   └── hooks/
│   │   │
│   │   ├── comments/
│   │   │   ├── api/
│   │   │   ├── components/ ← CommentThread, CommentInput, InternalBadge 등
│   │   │   └── hooks/      ← useComments, usePostComment 등
│   │   │
│   │   ├── notifications/
│   │   │   ├── api/
│   │   │   ├── components/ ← NotificationBell, NotificationItem 등
│   │   │   └── hooks/      ← useNotifications, useMarkAsRead 등
│   │   │
│   │   ├── organizations/  ← Admin 전용 기능
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   └── hooks/
│   │   │
│   │   ├── billing/        ← Admin/SuperAdmin 전용
│   │   │   ├── api/        ← plans, org_subscriptions, usage_records
│   │   │   ├── components/ ← PlanBadge, UsageProgressBar 등
│   │   │   └── hooks/
│   │   │
│   │   ├── staff-users/    ← Admin/SuperAdmin 전용
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   └── hooks/
│   │   │
│   │   └── settings/       ← SuperAdmin 전용
│   │       ├── api/
│   │       ├── components/
│   │       └── hooks/
│   │
│   └── portals/            ← 포털별 페이지 레이어
│       ├── public/         ← 비로그인 페이지
│       │   ├── pages/
│       │   │   ├── LandingPage.tsx
│       │   │   ├── LoginPage.tsx
│       │   │   ├── SignupPage.tsx
│       │   │   └── ForgotPasswordPage.tsx
│       │   └── layout/
│       │       └── PublicLayout.tsx
│       │
│       ├── portal/         ← Client Portal
│       │   ├── layout/
│       │   │   └── PortalLayout.tsx
│       │   └── pages/
│       │       ├── DashboardPage.tsx
│       │       ├── ProjectListPage.tsx
│       │       ├── ProjectDetailPage.tsx
│       │       ├── NewRequestPage.tsx
│       │       ├── DraftsPage.tsx
│       │       ├── ArchivePage.tsx
│       │       ├── TeamPage.tsx
│       │       ├── UsagePage.tsx
│       │       ├── NotificationsPage.tsx
│       │       └── settings/
│       │           ├── ProfilePage.tsx
│       │           ├── SecurityPage.tsx
│       │           ├── NotificationPrefsPage.tsx
│       │           └── OrgSettingsPage.tsx
│       │
│       ├── admin/          ← Admin Portal
│       │   ├── layout/
│       │   │   └── AdminLayout.tsx
│       │   └── pages/
│       │       ├── DashboardPage.tsx
│       │       ├── ProjectListPage.tsx
│       │       ├── ProjectDetailPage.tsx
│       │       ├── OrganizationListPage.tsx
│       │       ├── OrganizationDetailPage.tsx
│       │       └── NotificationsPage.tsx
│       │
│       └── super/          ← Super Admin Portal
│           ├── layout/
│           │   └── SuperLayout.tsx
│           └── pages/
│               ├── DashboardPage.tsx
│               ├── OrganizationsPage.tsx
│               ├── StaffUsersPage.tsx
│               ├── PlansPage.tsx
│               ├── SubscriptionsPage.tsx
│               ├── UsageAnalyticsPage.tsx
│               ├── ActivityLogsPage.tsx
│               ├── PromptTemplatesPage.tsx
│               └── SettingsPage.tsx
│
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── .env.local             ← VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── .env.example
└── package.json
```

---

## 3. 라우팅 구조

> 파일: `src/App.tsx`
> React Router v6 — `createBrowserRouter` + `RouterProvider` 사용

### 3-1. 라우트 상수

```typescript
// src/constants/routes.ts

export const ROUTES = {
  // Public
  HOME:            '/',
  LOGIN:           '/login',
  SIGNUP:          '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD:  '/reset-password',

  // Client Portal
  PORTAL:                    '/portal',
  PORTAL_DASHBOARD:          '/portal/dashboard',
  PORTAL_PROJECTS:           '/portal/projects',
  PORTAL_PROJECT_DETAIL:     '/portal/projects/:id',
  PORTAL_REQUESTS_NEW:       '/portal/requests/new',
  PORTAL_REQUESTS_DRAFTS:    '/portal/requests/drafts',
  PORTAL_ARCHIVE:            '/portal/archive',
  PORTAL_TEAM:               '/portal/team',
  PORTAL_USAGE:              '/portal/usage',
  PORTAL_NOTIFICATIONS:      '/portal/notifications',
  PORTAL_SETTINGS_PROFILE:   '/portal/settings/profile',
  PORTAL_SETTINGS_SECURITY:  '/portal/settings/security',
  PORTAL_SETTINGS_NOTIFS:    '/portal/settings/notifications',
  PORTAL_SETTINGS_ORG:       '/portal/settings/org',

  // Admin Portal
  ADMIN:                     '/admin',
  ADMIN_DASHBOARD:           '/admin/dashboard',
  ADMIN_PROJECTS:            '/admin/projects',
  ADMIN_PROJECT_DETAIL:      '/admin/projects/:id',
  ADMIN_ORGS:                '/admin/organizations',
  ADMIN_ORG_DETAIL:          '/admin/organizations/:id',
  ADMIN_NOTIFICATIONS:       '/admin/notifications',

  // Super Admin Portal
  SUPER:                     '/super',
  SUPER_DASHBOARD:           '/super/dashboard',
  SUPER_ORGS:                '/super/organizations',
  SUPER_ORG_DETAIL:          '/super/organizations/:id',
  SUPER_STAFF:               '/super/staff',
  SUPER_PLANS:               '/super/plans',
  SUPER_SUBSCRIPTIONS:       '/super/subscriptions',
  SUPER_USAGE:               '/super/usage',
  SUPER_ACTIVITY_LOGS:       '/super/activity-logs',
  SUPER_PROMPT_TEMPLATES:    '/super/prompt-templates',
  SUPER_SETTINGS:            '/super/settings',
} as const;
```

### 3-2. 라우터 구조 (의사 코드)

```
createBrowserRouter([
  // ── Public ──────────────────────────────────────────────────
  { path: '/',               element: <LandingPage /> },
  { path: '/login',          element: <LoginPage /> },
  { path: '/signup',         element: <SignupPage /> },
  { path: '/forgot-password',element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },

  // ── Client Portal (로그인 필수 + org_user만) ─────────────────
  {
    path: '/portal',
    element: <RequireAuth userType="org_user" />,   // Guard
    children: [
      { element: <PortalLayout />, children: [
        { index: true,        redirect: '/portal/dashboard' },
        { path: 'dashboard',  element: <PortalDashboardPage /> },
        { path: 'projects',   element: <PortalProjectListPage /> },
        { path: 'projects/:id', element: <PortalProjectDetailPage /> },
        { path: 'requests/new', element: <NewRequestPage /> },
        { path: 'requests/drafts', element: <DraftsPage /> },
        { path: 'archive',    element: <ArchivePage /> },
        { path: 'archive/:id', element: <ArchiveDetailPage /> },
        { path: 'team',       element: <RequireOrgRole minRole="org_admin"><TeamPage /></RequireOrgRole> },
        { path: 'usage',      element: <UsagePage /> },
        { path: 'notifications', element: <NotificationsPage /> },
        { path: 'settings',   children: [
          { path: 'profile',  element: <ProfilePage /> },
          { path: 'security', element: <SecurityPage /> },
          { path: 'notifications', element: <NotificationPrefsPage /> },
          { path: 'org',      element: <RequireOrgRole minRole="org_owner"><OrgSettingsPage /></RequireOrgRole> },
        ]},
      ]},
    ],
  },

  // ── Admin Portal (로그인 필수 + staff만) ─────────────────────
  {
    path: '/admin',
    element: <RequireAuth userType="staff" minRole="operator" />,
    children: [
      { element: <AdminLayout />, children: [
        { index: true,         redirect: '/admin/dashboard' },
        { path: 'dashboard',   element: <AdminDashboardPage /> },
        { path: 'projects',    element: <AdminProjectListPage /> },
        { path: 'projects/:id',element: <AdminProjectDetailPage /> },
        { path: 'organizations',element: <RequireStaffRole minRole="admin"><OrgListPage /></RequireStaffRole> },
        { path: 'organizations/:id', element: <RequireStaffRole minRole="admin"><OrgDetailPage /></RequireStaffRole> },
        { path: 'notifications',element: <AdminNotificationsPage /> },
      ]},
    ],
  },

  // ── Super Admin Portal (super_admin / admin만) ───────────────
  {
    path: '/super',
    element: <RequireAuth userType="staff" minRole="admin" />,
    children: [
      { element: <SuperLayout />, children: [
        { index: true,              redirect: '/super/dashboard' },
        { path: 'dashboard',        element: <SuperDashboardPage /> },
        { path: 'organizations',    element: <SuperOrgsPage /> },
        { path: 'organizations/:id',element: <SuperOrgDetailPage /> },
        { path: 'staff',            element: <RequireStaffRole minRole="super_admin"><StaffUsersPage /></RequireStaffRole> },
        { path: 'plans',            element: <RequireStaffRole minRole="super_admin"><PlansPage /></RequireStaffRole> },
        { path: 'subscriptions',    element: <SubscriptionsPage /> },
        { path: 'usage',            element: <UsageAnalyticsPage /> },
        { path: 'activity-logs',    element: <ActivityLogsPage /> },
        { path: 'prompt-templates', element: <PromptTemplatesPage /> },
        { path: 'settings',         element: <RequireStaffRole minRole="super_admin"><SettingsPage /></RequireStaffRole> },
      ]},
    ],
  },

  // ── 공통 ────────────────────────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
])
```

### 3-3. 로그인 후 리다이렉트 결정 로직

```
로그인 성공
→ JWT claims 확인 (user_type)
  → 'org_user'        → /portal/dashboard
  → 'staff'
    → staff_role
      → 'operator'    → /admin/dashboard
      → 'manager'     → /admin/dashboard
      → 'admin'       → /super/dashboard
      → 'super_admin' → /super/dashboard
```

---

## 4. 인증 구조

> 파일: `src/lib/supabase.ts`, `src/contexts/AuthContext.tsx`

### 4-1. Supabase 클라이언트 초기화

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
)
```

### 4-2. JWT Custom Claims 구조

Supabase Auth Hook (Database Hook) 또는 Edge Function에서 로그인 시 JWT에 주입:

```json
// staff 사용자의 JWT payload 예시
{
  "sub": "auth-user-uuid",
  "email": "manager@baikal.ai",
  "user_type": "staff",
  "staff_role": "manager",
  "iat": 1234567890,
  "exp": 1234567890
}

// org_user의 JWT payload 예시
{
  "sub": "auth-user-uuid",
  "email": "contact@client.com",
  "user_type": "org_user",
  "org_role": "org_admin",
  "organization_id": "org-uuid-here",
  "iat": 1234567890,
  "exp": 1234567890
}
```

**구현 방법 (Supabase):**
1. Supabase Dashboard → Authentication → Hooks
2. `custom_access_token` 훅 → Edge Function 연결
3. Edge Function에서 `staff_users` 또는 `organization_users` 테이블 조회 → JWT claims 추가

### 4-3. AuthContext 책임

```typescript
// src/contexts/AuthContext.tsx 가 제공하는 것:
interface AuthContextValue {
  appUser: AppUser | null;       // 현재 로그인한 사용자
  isLoading: boolean;            // 세션 확인 중
  isAuthenticated: boolean;      // 로그인 여부
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  // 편의 getter
  isStaff: boolean;
  isOrgUser: boolean;
  staffRole: StaffRole | null;
  orgRole: OrgRole | null;
  organizationId: UUID | null;
}
```

**인증 흐름:**
```
앱 시작
→ supabase.auth.getSession()
  → 세션 없음 → appUser = null → 로그인 페이지로
  → 세션 있음 → JWT 파싱 → user_type 확인
    → 'staff'    → staff_users 테이블 조회 → AppUser 구성
    → 'org_user' → organization_users 테이블 조회 → AppUser 구성
→ onAuthStateChange 구독 → 세션 변경 시 즉시 반영
```

### 4-4. 보안 주의사항

- JWT claims는 Supabase RLS 정책에서 `auth.jwt() ->> 'user_type'` 등으로 서버 사이드 검증
- 프론트엔드 권한 체크는 **UX 편의용**이며, 실제 보안은 RLS가 담당
- `anon key`만 클라이언트에 노출. `service role key`는 Edge Function에서만 사용
- 세션 토큰은 `localStorage`에 저장 (Supabase 기본값 — 내부 스태프 포털은 `sessionStorage` 검토)

---

## 5. 권한별 접근 제어 구조

### 5-1. 라우트 가드 컴포넌트

```typescript
// src/components/auth/RequireAuth.tsx
// 역할: 인증 여부 + userType 체크
// 미충족 시: /login 으로 redirect

// src/components/auth/RequireStaffRole.tsx
// 역할: staff_role 계층 체크
// 계층: super_admin > admin > manager > operator
// 미충족 시: /admin/dashboard (권한 없음 메시지)

// src/components/auth/RequireOrgRole.tsx
// 역할: org_role 계층 체크
// 계층: org_owner > org_admin > org_member > viewer
// 미충족 시: /portal/dashboard (권한 없음 메시지)
```

### 5-2. 권한 체크 훅

```typescript
// src/hooks/usePermission.ts

interface UsePermissionReturn {
  // Staff 권한
  isOperatorOrAbove: boolean;
  isManagerOrAbove: boolean;
  isAdminOrAbove: boolean;
  isSuperAdmin: boolean;

  // Org 권한
  isViewerOrAbove: boolean;
  isMemberOrAbove: boolean;
  isOrgAdminOrAbove: boolean;
  isOrgOwner: boolean;

  // 기능별 권한
  canCreateRequest: boolean;      // org_member 이상
  canApproveProject: boolean;     // org_admin 이상 또는 admin 이상
  canWriteExternalComment: boolean;
  canWriteInternalComment: boolean;
  canUploadOutput: boolean;
  canAssignOperator: boolean;
  canChangeProjectStatus: boolean;
  canForceStatusChange: boolean;  // admin 이상
  canCancelProject: boolean;      // admin 이상
  canManageOrganizations: boolean;
  canManagePlans: boolean;        // super_admin 만
  canManageSettings: boolean;     // super_admin 만
}
```

### 5-3. 컴포넌트 레벨 권한 처리

```typescript
// 패턴 1: PermissionGate 래퍼 컴포넌트
<PermissionGate requires="canApproveProject">
  <ApproveButton />
</PermissionGate>

// 패턴 2: 훅 사용
const { canCreateRequest } = usePermission();
if (!canCreateRequest) return <DisabledState message="요청 생성 권한이 없습니다" />;

// 패턴 3: 조건부 렌더링 (버튼 비활성화)
<Button
  disabled={!canAssignOperator}
  title={!canAssignOperator ? '매니저 이상 권한 필요' : undefined}
>
  담당자 배정
</Button>
```

### 5-4. 프로젝트 레벨 권한 (Row-level)

| 상황 | 권한 조건 |
|------|---------|
| 수정 요청 작성 | Org Member: 자신이 요청한 프로젝트만 \| Org Admin 이상: 소속 조직 전체 |
| 외부 댓글 작성 | Org Member: 자신이 요청한 프로젝트만 \| Org Admin 이상: 소속 조직 전체 |
| 결과물 업로드 | Operator: 배정된 프로젝트만 \| Manager 이상: 전체 |
| 상태 변경 (운영) | Operator: IN_PRODUCTION → INTERNAL_REVIEW만 \| Manager 이상: 전체 |

---

## 6. Client Portal 화면 목록

> 접근 대상: `organization_users` (org_owner / org_admin / org_member / viewer)

| # | 경로 | 화면명 | 최소 권한 | 핵심 기능 |
|---|------|--------|---------|---------|
| P-01 | `/portal/dashboard` | 대시보드 | viewer | 프로젝트 현황 요약, 플랜 사용량, 액션 필요 항목, 납품 예정 목록 |
| P-02 | `/portal/projects` | 프로젝트 목록 | viewer | 14개 상태 필터, 콘텐츠 유형 필터, 날짜 필터, 페이지네이션 |
| P-03 | `/portal/projects/:id?tab=overview` | 프로젝트 개요 탭 | viewer | 요청 브리프 요약, 현재 상태, SLA 상태, 납품 예정일, 프로젝트 타임라인 |
| P-04 | `/portal/projects/:id?tab=deliverables` | 결과물 탭 | viewer | 버전 목록, 파일 미리보기, 수정 잔여 횟수, 승인 버튼 |
| P-05 | `/portal/projects/:id?tab=messages` | 메시지 탭 | viewer | 외부 댓글 스레드, 수정 요청 폼, 수정 이력 목록 |
| P-06 | `/portal/projects/:id?tab=files` | 파일 탭 | viewer | 납품 파일 목록, Signed URL 다운로드 |
| P-07 | `/portal/requests/new` | 새 요청 생성 | org_member | 콘텐츠 유형 선택, 동적 브리프 폼, DRAFT 자동 저장, 제출 확인 |
| P-08 | `/portal/requests/drafts` | 임시 저장 목록 | org_member | 자동 저장 DRAFT 목록, 이어서 작성, 삭제 |
| P-09 | `/portal/archive` | 아카이브 목록 | viewer | ARCHIVED 프로젝트 목록, 콘텐츠 유형/날짜 필터 |
| P-10 | `/portal/archive/:id` | 아카이브 상세 | viewer | 납품 이력, 파일 재다운로드 |
| P-11 | `/portal/team` | 팀 관리 | org_admin | 멤버 목록, 초대, 역할 변경, 비활성화 |
| P-12 | `/portal/usage` | 사용량 현황 | viewer | 월간 요청 건수, 스토리지 사용량, 수정 횟수, 구독 플랜 정보 |
| P-13 | `/portal/notifications` | 알림 목록 | viewer | 알림 목록, 읽음 처리, 프로젝트 링크 |
| P-14 | `/portal/settings/profile` | 프로필 설정 | viewer | 이름, 프로필 이미지, 타임존 |
| P-15 | `/portal/settings/security` | 보안 설정 | viewer | 비밀번호 변경, 활성 세션 목록 |
| P-16 | `/portal/settings/notifications` | 알림 설정 | viewer | 이메일 알림 수신 여부, 알림 유형별 설정 |
| P-17 | `/portal/settings/org` | 조직 설정 | org_owner | 조직명, 로고, 담당자 정보 변경 |

**Phase 1 우선순위:**
- 필수: P-01, P-02, P-03, P-04, P-05, P-06, P-07, P-08
- 2순위: P-12, P-13, P-14, P-15
- 3순위: P-09, P-10, P-11, P-16, P-17

---

## 7. Admin Portal 화면 목록

> 접근 대상: `staff_users` (operator / manager / admin)
> operator는 배정된 프로젝트만 접근

| # | 경로 | 화면명 | 최소 권한 | 핵심 기능 |
|---|------|--------|---------|---------|
| A-01 | `/admin/dashboard` | 운영 대시보드 | operator | 긴급 처리 건, 배정 대기, 전체 상태 현황, 담당자별 워크로드, 오늘 납품 예정 |
| A-02 | `/admin/projects` | 전체 프로젝트 목록 | operator | 상태/고객사/유형/SLA/담당자 필터, 배정 대기 뷰, 마감 임박 뷰 |
| A-03 | `/admin/projects/:id?tab=brief` | 프로젝트 브리프 탭 | operator | 고객 요청 브리프 전체 내용, 고객 조직 정보, 이전 버전 요청 이력 |
| A-04 | `/admin/projects/:id?tab=work` | 작업 관리 탭 | operator | 담당자 배정(manager), 납품 예정일 설정(manager), 상태 변경, 결과물 업로드, 버전 관리 |
| A-05 | `/admin/projects/:id?tab=communication` | 커뮤니케이션 탭 | operator | 외부 댓글 + 내부 메모 통합 뷰, is_internal 탭 분리, 수정 요청 이력 |
| A-06 | `/admin/projects/:id?tab=history` | 변경 이력 탭 | operator | activity_logs 기반 프로젝트 타임라인 |
| A-07 | `/admin/organizations` | 고객사 목록 | admin | 조직 목록, 구독 플랜 표시, 담당 매니저 필터 |
| A-08 | `/admin/organizations/:id` | 고객사 상세 | admin | 조직 정보, 구독 현황, 사용량, 멤버 목록, 프로젝트 목록 |
| A-09 | `/admin/notifications` | 알림 목록 | operator | Staff 대상 알림, 읽음 처리 |

**Phase 1 우선순위:**
- 필수: A-01, A-02, A-03, A-04, A-05
- 2순위: A-06, A-09
- 3순위: A-07, A-08

---

## 8. Super Admin Portal 화면 목록

> 접근 대상: `staff_users` (admin / super_admin)
> Plans/Staff/Settings 관리는 super_admin만

| # | 경로 | 화면명 | 최소 권한 | 핵심 기능 |
|---|------|--------|---------|---------|
| S-01 | `/super/dashboard` | 시스템 대시보드 | admin | 전체 조직 수, 전체 프로젝트 현황, 이번 달 사용량 집계, 알림 요약 |
| S-02 | `/super/organizations` | 전체 조직 관리 | admin | 조직 목록, 구독 상태, 계정 매니저, 조직 생성 버튼 |
| S-03 | `/super/organizations/:id` | 조직 상세 관리 | admin | 조직 정보 수정, 구독 변경, 사용량 상세, 멤버 관리, 내부 메모 |
| S-04 | `/super/staff` | Staff 계정 관리 | super_admin | Staff 목록, 계정 생성, 역할 변경, 비활성화, MFA 상태 |
| S-05 | `/super/plans` | 요금제 관리 | super_admin | 요금제 목록, 신규 생성, 수정, 비활성화 |
| S-06 | `/super/subscriptions` | 구독 관리 | admin | 전체 구독 현황, 만료 임박 구독 목록, 플랜 변경 처리 |
| S-07 | `/super/usage` | 사용량 분석 | admin | 조직별 사용량 집계, 기간별 트렌드, 초과 조직 목록 |
| S-08 | `/super/activity-logs` | 감사 로그 | super_admin | 전체 activity_logs 조회, 액션 코드/조직/기간 필터, 내보내기 |
| S-09 | `/super/prompt-templates` | 프롬프트 관리 | admin | 템플릿 목록, 생성/수정/비활성화, 변수 에디터, 버전 이력 |
| S-10 | `/super/settings` | 전역 설정 | super_admin | settings 테이블 key-value 관리, Feature Flags 토글 |

**Phase 1 우선순위:**
- 필수: S-01, S-02, S-03, S-09
- 2순위: S-04, S-06, S-07
- 3순위: S-05, S-08, S-10

---

## 9. 공통 컴포넌트 목록

> 파일 위치: `src/components/`
> 3개 포털에서 재사용되는 컴포넌트. 포털 전용 컴포넌트는 `features/` 또는 `portals/` 내부에 위치.

### 9-1. UI 원자 컴포넌트 (`src/components/ui/`)

| 컴포넌트 | 파일명 | 역할 |
|---------|--------|------|
| Button | `Button.tsx` | Primary / Secondary / Ghost / Destructive 변형, Loading 상태 |
| Input | `Input.tsx` | 텍스트 입력, 에러 상태, Prefix/Suffix 슬롯 |
| Textarea | `Textarea.tsx` | 자동 높이 조절, 글자수 카운터 |
| Select | `Select.tsx` | 단일 선택, 검색 가능, 그룹 지원 |
| MultiSelect | `MultiSelect.tsx` | 다중 선택, 태그 표시 |
| Checkbox | `Checkbox.tsx` | 체크박스 + 라벨 |
| RadioGroup | `RadioGroup.tsx` | 라디오 버튼 그룹 |
| Badge | `Badge.tsx` | 색상 변형 배지 (상태, 역할, 우선순위 표시용) |
| Avatar | `Avatar.tsx` | 이미지 아바타, 이니셜 폴백 |
| Tooltip | `Tooltip.tsx` | 마우스 오버 툴팁 |
| Modal | `Modal.tsx` | 모달 다이얼로그 (포커스 트랩, ESC 닫기) |
| Drawer | `Drawer.tsx` | 사이드 슬라이드 패널 |
| Dropdown | `Dropdown.tsx` | 드롭다운 메뉴 |
| Tabs | `Tabs.tsx` | URL 쿼리 기반 탭 (`?tab=`) |
| Pagination | `Pagination.tsx` | 페이지 이동 컨트롤 |
| Divider | `Divider.tsx` | 구분선 |

### 9-2. 레이아웃 컴포넌트 (`src/components/layout/`)

| 컴포넌트 | 파일명 | 역할 |
|---------|--------|------|
| Sidebar | `Sidebar.tsx` | 사이드바 네비게이션 (포털별 메뉴 prop) |
| TopBar | `TopBar.tsx` | 상단 바 (알림 벨, 사용자 메뉴, 포털명) |
| PageHeader | `PageHeader.tsx` | 페이지 제목 + 부제목 + 우측 액션 버튼 슬롯 |
| ContentArea | `ContentArea.tsx` | 메인 콘텐츠 영역 패딩/최대폭 |
| SectionCard | `SectionCard.tsx` | 카드 형태의 섹션 컨테이너 |
| EmptyState | `EmptyState.tsx` | 데이터 없을 때 빈 상태 표시 |
| ErrorBoundary | `ErrorBoundary.tsx` | React 에러 바운더리 |

### 9-3. 데이터 표시 컴포넌트 (`src/components/data/`)

| 컴포넌트 | 파일명 | 역할 |
|---------|--------|------|
| ProjectStatusBadge | `ProjectStatusBadge.tsx` | 14개 프로젝트 상태 색상 배지 |
| SlaStatusBadge | `SlaStatusBadge.tsx` | NORMAL/DUE_SOON/OVERDUE/DELIVERED 배지 |
| PriorityBadge | `PriorityBadge.tsx` | low/normal/high/urgent 배지 |
| ContentTypeIcon | `ContentTypeIcon.tsx` | 콘텐츠 유형별 아이콘 + 이름 |
| OrgRoleBadge | `OrgRoleBadge.tsx` | 조직 역할 배지 |
| StaffRoleBadge | `StaffRoleBadge.tsx` | Staff 역할 배지 |
| UserAvatar | `UserAvatar.tsx` | 이름 + 아바타 조합 |
| DateDisplay | `DateDisplay.tsx` | 날짜 포맷 (상대 시간 / 절대 날짜 전환) |
| FileSize | `FileSize.tsx` | bytes → KB/MB/GB 변환 표시 |
| UsageBar | `UsageBar.tsx` | 사용량 프로그레스 바 (색상 임계점 지원) |
| DataTable | `DataTable.tsx` | 정렬/필터 지원 테이블 (TanStack Table 기반) |
| StatCard | `StatCard.tsx` | 대시보드 통계 카드 (수치 + 레이블 + 변화율) |
| Timeline | `Timeline.tsx` | activity_logs 기반 이벤트 타임라인 |

### 9-4. 피드백 컴포넌트 (`src/components/feedback/`)

| 컴포넌트 | 파일명 | 역할 |
|---------|--------|------|
| Toast | `Toast.tsx` | 성공/에러/정보/경고 토스트 알림 |
| LoadingSpinner | `LoadingSpinner.tsx` | 로딩 인디케이터 (3가지 크기) |
| SkeletonLoader | `SkeletonLoader.tsx` | 콘텐츠 로딩 스켈레톤 |
| ConfirmDialog | `ConfirmDialog.tsx` | 파괴적 액션 확인 다이얼로그 |
| AlertBanner | `AlertBanner.tsx` | 페이지 상단 알림 배너 (PENDING_INFO 등) |
| PermissionDenied | `PermissionDenied.tsx` | 권한 없음 화면 |

### 9-5. 인증 가드 컴포넌트 (`src/components/auth/`)

| 컴포넌트 | 파일명 | 역할 |
|---------|--------|------|
| RequireAuth | `RequireAuth.tsx` | 로그인 필수 + userType 체크 라우트 가드 |
| RequireStaffRole | `RequireStaffRole.tsx` | Staff 역할 계층 체크 |
| RequireOrgRole | `RequireOrgRole.tsx` | Org 역할 계층 체크 |
| PermissionGate | `PermissionGate.tsx` | 컴포넌트 레벨 권한 래퍼 |

---

## 10. 개발 우선순위

### Phase 1 개발 Sprint 계획 (8 Sprints)

#### Sprint 1 — 프로젝트 기반 셋업
**목표**: 개발 환경 완성 + 인증 구조 확립

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| 프로젝트 초기화 | `npm create vite@latest` → React + TypeScript | |
| 의존성 설치 | TailwindCSS, React Router, TanStack Query, Supabase JS | |
| Supabase 클라이언트 | `src/lib/supabase.ts` | 환경변수 설정 |
| TypeScript 타입 | `src/types/database.ts` | 섹션 1 전체 |
| 라우트 상수 | `src/constants/routes.ts` | |
| AuthContext | `src/contexts/AuthContext.tsx` | JWT claims 파싱 포함 |
| 로그인 페이지 | `LoginPage.tsx` | 이메일/비밀번호 |
| 라우트 가드 | RequireAuth, RequireStaffRole, RequireOrgRole | |
| 라우터 구조 | `src/App.tsx` 전체 라우트 설정 | |
| Supabase Auth Hook | Edge Function으로 JWT custom claims 주입 | **배포 필요** |

#### Sprint 2 — Client Portal 핵심 (요청 생성)
**목표**: 고객이 AI 콘텐츠를 요청할 수 있는 최소 흐름

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| Portal 레이아웃 | `PortalLayout.tsx` (사이드바 + 상단바) | |
| 콘텐츠 유형 선택 | `ContentTypePicker.tsx` | content_types 테이블 조회 |
| 동적 브리프 폼 | `DynamicBriefForm.tsx` | request_form_schema JSONB 렌더링 |
| DRAFT 자동 저장 | `useDraftAutosave.ts` | 30초 인터벌, draft_data JSONB 저장 |
| 임시 저장 목록 | `DraftsPage.tsx` | |
| 요청 제출 | 브리프 → SUBMITTED 상태 전환 | |

#### Sprint 3 — Client Portal 핵심 (프로젝트 조회)
**목표**: 고객이 프로젝트 진행 상황을 확인하는 흐름

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| 프로젝트 목록 | `PortalProjectListPage.tsx` | 상태 필터, 페이지네이션 |
| 프로젝트 상세 | 4탭 구조 | |
| 개요 탭 | 브리프 요약, 상태, SLA, 타임라인 | |
| ProjectStatusBadge | 14개 상태 색상 배지 | |
| SlaStatusBadge | DUE_SOON/OVERDUE 시각화 | |
| 대시보드 | `PortalDashboardPage.tsx` | 상태별 카운트, 액션 필요 항목 |

#### Sprint 4 — Admin Portal 핵심 (프로젝트 관리)
**목표**: 운영팀이 요청을 수락하고 제작을 시작하는 흐름

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| Admin 레이아웃 | `AdminLayout.tsx` | |
| 운영 대시보드 | `AdminDashboardPage.tsx` | 배정 대기, 마감 임박 |
| 전체 프로젝트 목록 | `AdminProjectListPage.tsx` | 다중 필터 |
| 브리프 탭 | 고객 요청 내용 전체 표시 | |
| 작업 탭 | 담당자 배정, 상태 변경 | |
| 상태 변경 플로우 | SUBMITTED → ACCEPTED → ... 전환 UI | |

#### Sprint 5 — 결과물 납품 흐름
**목표**: 운영팀이 결과물을 업로드하고 고객이 확인하는 흐름

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| 결과물 업로드 | Supabase Storage 연동, `files` 테이블 기록 | |
| 버전 관리 | content_versions, output_number/version_number | |
| 결과물 탭 (Client) | 버전 목록, 파일 미리보기 | |
| 파일 탭 (Client) | Signed URL 다운로드 | 24시간 만료 |
| 승인 흐름 | CLIENT_REVIEW → APPROVED 버튼 | Org Admin 이상 |
| 납품 처리 | APPROVED → DELIVERED 상태 전환 | |

#### Sprint 6 — 커뮤니케이션 흐름
**목표**: 고객-운영팀 댓글 및 수정 요청

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| 댓글 시스템 | CommentThread, CommentInput | is_internal 분리 |
| 내부 댓글 | Staff only, 고객에게 RLS 차단 | |
| 수정 요청 폼 | RevisionRequestForm + 파일 첨부 | |
| 수정 이력 | RevisionTimeline | |
| 알림 시스템 | notifications 테이블 실시간 구독 | Supabase Realtime |

#### Sprint 7 — Super Admin Portal
**목표**: 플랫폼 운영 관리 기본 기능

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| Super 레이아웃 | `SuperLayout.tsx` | |
| 조직 관리 | CRUD + 구독 현황 | |
| 구독 관리 | 플랜 연결, 변경 처리 | |
| 사용량 분석 | 조직별 usage_records 집계 | |
| 프롬프트 관리 | 템플릿 CRUD, 변수 에디터 | |

#### Sprint 8 — 마무리 + RLS 적용
**목표**: 보안 완성 + 품질 보완

| 항목 | 작업 내용 | 비고 |
|------|---------|------|
| RLS 정책 SQL | `supabase/rls.sql` 완성 및 적용 | **보안 필수** |
| 에러 처리 통합 | ErrorBoundary, Toast 에러 메시지 | |
| 로딩 상태 | SkeletonLoader 전체 적용 | |
| 사용량 페이지 | 고객 포털 사용량 현황 | |
| Staff 관리 | Super Admin → Staff CRUD | |
| 전역 설정 | settings 테이블 관리 UI | |
| 테스트 | 핵심 플로우 E2E 테스트 (선택) | |

---

### 최우선 개발 경로 (Critical Path)

```
Sprint 1 : 인증 기반 완성
    ↓
Sprint 2 : 고객 요청 생성
    ↓
Sprint 3 : 고객 프로젝트 조회
    ↓
Sprint 4 : 운영팀 프로젝트 관리
    ↓
Sprint 5 : 결과물 납품
    ↓ (병렬 가능)
Sprint 6 : 커뮤니케이션
Sprint 7 : Super Admin 관리
    ↓
Sprint 8 : RLS 보안 완성
```

**Sprint 1-5 완성 = Phase 1 MVP 최소 동작 가능 상태**

---

*이 문서는 supabase/schema.sql 기준이며 RLS 적용 후 TypeScript 타입 변경 없음.*
*화면 코드 작성 시 이 문서를 기준으로 한다.*
