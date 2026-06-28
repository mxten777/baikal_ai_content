import type {
  UUID,
  ISODateString,
  DateString,
  StaffRole,
  OrgRole,
  ProjectStatus,
  ProjectPriority,
  SlaStatus,
  ContentRequestStatus,
  SubscriptionStatus,
  UsageLimitType,
  UsageRecordType,
  FilePurpose,
  UploaderType,
  AuthorType,
  ActorType,
  RecipientType,
  InvitedByType,
  DeletedByType,
  RevisionStatus,
  SupportLevel,
  ContentTypeCode,
  ResetPeriod,
  StorageBucket,
  BillingPeriod,
} from './enums'
import type { RequestFormSchema, MetadataSchema, FileMetadata, PromptVariable } from './schemas'

export interface Settings {
  key: string
  value: unknown
  description: string | null
  is_public: boolean
  updated_by: UUID | null
  updated_at: ISODateString
}

export interface StaffUser {
  id: UUID
  email: string
  full_name: string
  avatar_url: string | null
  staff_role: StaffRole
  specialty_types: string[]
  phone: string | null
  timezone: string
  is_active: boolean
  mfa_enabled: boolean
  last_login_at: ISODateString | null
  deleted_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface Plan {
  id: UUID
  plan_code: string
  plan_name: string
  plan_name_ko: string
  description: string | null
  monthly_price_krw: number
  annual_price_krw: number
  monthly_requests: number
  storage_gb: number
  max_users: number
  max_concurrent_projects: number
  ai_credits_monthly: number
  max_downloads_per_file: number
  default_max_revisions: number
  sla_delivery_days: number
  support_level: SupportLevel
  is_public: boolean
  is_active: boolean
  sort_order: number
  created_at: ISODateString
  updated_at: ISODateString
}

export interface ContentType {
  type_code: ContentTypeCode
  type_name: string
  type_name_en: string
  description: string | null
  icon: string | null
  is_active: boolean
  is_coming_soon: boolean
  request_form_schema: RequestFormSchema
  metadata_schema: MetadataSchema
  output_formats: string[]
  default_max_revisions: number
  estimated_turnaround_days: number | null
  sort_order: number
  created_at: ISODateString
  updated_at: ISODateString
}

export interface Organization {
  id: UUID
  name: string
  slug: string
  business_type: string | null
  logo_url: string | null
  account_manager_id: UUID | null
  primary_contact_name: string | null
  primary_contact_email: string | null
  primary_contact_phone: string | null
  is_active: boolean
  notes: string | null
  deleted_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface OrgSubscription {
  id: UUID
  organization_id: UUID
  plan_id: UUID
  status: SubscriptionStatus
  started_at: ISODateString
  expires_at: ISODateString | null
  custom_monthly_requests: number | null
  custom_max_revisions: number | null
  custom_storage_gb: number | null
  custom_max_users: number | null
  notes: string | null
  created_by: UUID | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface UsageLimit {
  id: UUID
  organization_id: UUID
  subscription_id: UUID
  limit_type: UsageLimitType
  limit_value: number
  reset_period: ResetPeriod
  effective_from: ISODateString
  effective_until: ISODateString | null
  created_at: ISODateString
}

export interface OrganizationUser {
  id: UUID
  organization_id: UUID
  email: string
  full_name: string
  avatar_url: string | null
  org_role: OrgRole
  invited_by: UUID | null
  invited_by_type: InvitedByType | null
  invited_at: ISODateString | null
  joined_at: ISODateString | null
  is_active: boolean
  last_login_at: ISODateString | null
  deleted_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface Project {
  id: UUID
  organization_id: UUID
  requester_id: UUID
  content_type_id: ContentTypeCode
  primary_assignee_id: UUID | null
  title: string
  status: ProjectStatus
  priority: ProjectPriority
  requested_due_date: DateString | null
  estimated_delivery_date: DateString | null
  promised_delivery_date: DateString | null
  delivered_at: ISODateString | null
  completed_at: ISODateString | null
  sla_status: SlaStatus
  current_revision_count: number
  max_revisions: number
  final_version_id: UUID | null
  cancelled_at: ISODateString | null
  cancelled_by: UUID | null
  cancellation_reason: string | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface ContentRequest {
  id: UUID
  project_id: UUID
  content_type_id: ContentTypeCode
  submitted_by: UUID
  status: ContentRequestStatus
  draft_data: Record<string, unknown>
  autosaved_at: ISODateString | null
  brief_data: Record<string, unknown>
  additional_info: string | null
  submitted_at: ISODateString | null
  version: number
  created_at: ISODateString
  updated_at: ISODateString
}

export interface ContentOutput {
  id: UUID
  project_id: UUID
  request_id: UUID
  output_number: number
  title: string | null
  description: string | null
  created_by: UUID
  is_final: boolean
  created_at: ISODateString
  updated_at: ISODateString
}

export interface ContentVersion {
  id: UUID
  output_id: UUID
  project_id: UUID
  version_number: number
  label: string | null
  notes: string | null
  uploaded_by: UUID
  is_published: boolean
  published_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface File {
  id: UUID
  organization_id: UUID
  uploaded_by: UUID
  uploader_type: UploaderType
  file_purpose: FilePurpose
  content_version_id: UUID | null
  content_request_id: UUID | null
  file_name: string
  storage_path: string
  storage_bucket: StorageBucket
  file_size_bytes: number
  mime_type: string
  file_metadata: FileMetadata
  is_final_deliverable: boolean
  is_published: boolean
  published_at: ISODateString | null
  expires_at: ISODateString | null
  is_deleted: boolean
  deleted_at: ISODateString | null
  deleted_by: UUID | null
  deleted_by_type: DeletedByType | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface UsageRecord {
  id: UUID
  organization_id: UUID
  plan_id: UUID | null
  usage_type: UsageRecordType
  usage_amount: number
  billing_period: BillingPeriod
  related_project_id: UUID | null
  related_file_id: UUID | null
  metadata: Record<string, unknown>
  recorded_at: ISODateString
  created_at: ISODateString
}

export interface RevisionRequest {
  id: UUID
  project_id: UUID
  version_id: UUID
  requested_by: UUID
  revision_number: number
  description: string
  status: RevisionStatus
  acknowledged_by: UUID | null
  acknowledged_at: ISODateString | null
  resolved_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface RevisionAttachment {
  id: UUID
  revision_request_id: UUID
  file_id: UUID
  sort_order: number
  created_at: ISODateString
}

export interface Comment {
  id: UUID
  project_id: UUID
  author_id: UUID
  author_type: AuthorType
  parent_id: UUID | null
  body: string
  is_internal: boolean
  is_edited: boolean
  deleted_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}

export interface ActivityLog {
  id: UUID
  actor_id: UUID | null
  actor_type: ActorType
  action_code: string
  action_category: string | null
  resource_type: string | null
  resource_id: UUID | null
  organization_id: UUID | null
  project_id: UUID | null
  before_state: Record<string, unknown> | null
  after_state: Record<string, unknown> | null
  metadata: Record<string, unknown>
  ip_address: string | null
  user_agent: string | null
  created_at: ISODateString
}

export interface Notification {
  id: UUID
  recipient_id: UUID
  recipient_type: RecipientType
  notification_type: string
  title: string
  body: string
  action_url: string | null
  related_project_id: UUID | null
  is_read: boolean
  read_at: ISODateString | null
  email_sent: boolean
  email_sent_at: ISODateString | null
  deleted_at: ISODateString | null
  created_at: ISODateString
}

export interface PromptTemplate {
  id: UUID
  content_type_id: ContentTypeCode
  name: string
  description: string | null
  prompt_body: string
  variables: PromptVariable[]
  is_active: boolean
  version: number
  created_by: UUID | null
  deleted_at: ISODateString | null
  created_at: ISODateString
  updated_at: ISODateString
}
