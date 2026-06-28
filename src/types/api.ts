import type {
  Organization,
  StaffUser,
  OrganizationUser,
  ContentType,
  Project,
  ContentRequest,
  ContentOutput,
  ContentVersion,
  File,
  Comment,
  RevisionRequest,
  ActivityLog,
} from './tables'
import type {
  UUID,
  ProjectStatus,
  SlaStatus,
  ProjectPriority,
  ContentTypeCode,
} from './enums'

// ── 공통 페이지네이션 ────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  hasMore: boolean
}

// ── 프로젝트 목록 (JOIN) ─────────────────────────────────────────
export interface ProjectListItem extends Project {
  organization: Pick<Organization, 'id' | 'name' | 'slug' | 'logo_url'>
  content_type: Pick<ContentType, 'type_code' | 'type_name' | 'type_name_en' | 'icon'>
  primary_assignee: Pick<StaffUser, 'id' | 'full_name' | 'avatar_url'> | null
  requester: Pick<OrganizationUser, 'id' | 'full_name' | 'avatar_url'>
}

// ── 조직 사용자 — 조직 정보 포함 ─────────────────────────────────
export interface OrgUserWithOrg extends OrganizationUser {
  organization: Organization
}

// ── 프로젝트 필터 ────────────────────────────────────────────────
export interface ProjectFilters {
  status?: ProjectStatus[]
  content_type_id?: ContentTypeCode
  sla_status?: SlaStatus
  priority?: ProjectPriority
  organization_id?: UUID  // Admin: filter by org
  assignee_id?: UUID      // Admin: filter by assignee
  search?: string         // title ilike
}

export type ProjectSortOption =
  | 'created_at_desc'
  | 'created_at_asc'
  | 'due_date_asc'
  | 'due_date_desc'
  | 'updated_at_desc'
  | 'status'

// ── 프로젝트 상태 타임라인 아이템 ─────────────────────────────────
export interface ProjectTimelineItem {
  status: ProjectStatus
  label: string
  occurredAt: string | null
  isActive: boolean
  isPast: boolean
  isCancelled: boolean
}

// ── 클라이언트 프로젝트 상세 ──────────────────────────────────────
// - 내부 댓글(is_internal=true) 미포함
// - 담당자 개인정보 최소화
export interface ClientProjectDetail {
  project: Project & {
    content_type_name: string
    content_type_name_en: string
    requester_name: string
    requester_email: string
  }
  request: ContentRequest | null
  outputs: (ContentOutput & {
    versions: (ContentVersion & {
      files: File[]
    })[]
  })[]
  deliverable_files: File[]
  comments: Comment[]         // is_internal=false only
  revision_requests: RevisionRequest[]
}

// ── 어드민 프로젝트 상세 ──────────────────────────────────────────
// - 전체 댓글 포함
// - 담당자 정보 포함
export interface AdminProjectDetail {
  project: Project & {
    content_type_name: string
    content_type_name_en: string
    organization_name: string
    requester_name: string
    requester_email: string
    assignee_name: string | null
    assignee_email: string | null
  }
  request: ContentRequest | null
  outputs: (ContentOutput & {
    versions: (ContentVersion & {
      files: File[]
    })[]
  })[]
  all_files: File[]
  comments: Comment[]         // all including is_internal
  revision_requests: RevisionRequest[]
  activities: ActivityLog[]
}

// ── 프로젝트 통계 ────────────────────────────────────────────────
export interface ClientProjectStats {
  active_count: number    // ACCEPTED ~ INTERNAL_REVIEW
  review_count: number    // CLIENT_REVIEW | REVISION_REQUESTED
  monthly_count: number   // this month
  delivered_count: number // DELIVERED | COMPLETED
}

export interface AdminProjectStats {
  total_active: number
  pending_queue: number   // SUBMITTED | PENDING_INFO
  sla_risk: number        // OVERDUE | DUE_SOON
  due_today: number
}
