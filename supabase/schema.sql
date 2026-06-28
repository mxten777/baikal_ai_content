-- ================================================================
-- BAIKAL AI Content Studio
-- Phase 1 Database Schema — Supabase PostgreSQL 15+
-- Version : 1.0  |  Date : 2026-06-28
-- ================================================================
--
-- [확정된 기술 결정]
--   R-01 : ENUM 미사용 → TEXT + CHECK 제약조건
--   R-02 : 파일 만료 배치 → Phase 2 (Edge Function + Cron)
--   R-03 : DELIVERED→COMPLETED 7일 자동 전환 → Phase 2 배치
--          (필드 설계만 반영: completed_at, delivered_at)
--   R-04 : MFA → Super Admin / Admin 선택 적용만 (전사 강제 Phase 2)
--
-- [절대 만들지 않는 것]
--   ✗ profiles  ✗ archive_items  ✗ version_files
--   ✗ duration_seconds 컬럼  ✗ revision_requests.attachments TEXT[]
--   ✗ ENUM 타입
--
-- [FK 생성 순서 제약 처리]
--   - projects.final_version_id → content_versions.id
--     : 순환 참조이므로 ALTER TABLE로 후반에 추가
--   - usage_records.related_file_id → files.id
--     : files 생성 후 ALTER TABLE로 추가
-- ================================================================



-- ================================================================
-- SECTION 1 : 설계 요약 (주석)
-- ================================================================
--
-- 테이블 20개 (Phase 1)
-- ┌─ 사용자/권한 (3)
-- │    staff_users, organizations, organization_users
-- ├─ SaaS 과금 (4)
-- │    plans, org_subscriptions, usage_limits, usage_records
-- ├─ 프로젝트/콘텐츠 (6)
-- │    projects, content_types, content_requests,
-- │    content_outputs, content_versions, files
-- ├─ 수정/커뮤니케이션 (5)
-- │    revision_requests, revision_attachments,
-- │    comments, activity_logs, notifications
-- └─ 운영/AI (2)
--      prompt_templates, settings
--
-- files 테이블 연결 전략 (다형성 최소화)
--   output 파일     → files.content_version_id  (FK, nullable)
--   reference 파일  → files.content_request_id  (FK, nullable)
--   revision 첨부   → revision_attachments 중간 테이블
--   avatar 파일     → files (standalone, purpose='avatar')
--
-- 폴리모픽 ID 처리 (DB FK 없이 app 레벨 보장)
--   comments.author_id + author_type
--   activity_logs.actor_id + actor_type
--   notifications.recipient_id + recipient_type
--   files.uploaded_by + uploader_type
-- ================================================================



-- ================================================================
-- SECTION 2 : 확장 설치 및 공통 함수
-- ================================================================

-- UUID 생성 (Supabase/PostgreSQL 13+ 내장 gen_random_uuid() 사용)
-- pgcrypto는 별도 설치 불필요

-- updated_at 자동 갱신 트리거 함수
CREATE OR REPLACE FUNCTION public.fn_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.fn_update_updated_at() IS
  'updated_at 컬럼을 현재 시각으로 자동 갱신하는 트리거 함수';



-- ================================================================
-- SECTION 3 : 테이블 생성 (20개)
-- ================================================================

-- ----------------------------------------------------------------
-- 3-01. settings
-- 목적: 플랫폼 전역 설정값 Key-Value 관리
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.settings (
    key              TEXT        PRIMARY KEY,
    value            JSONB       NOT NULL DEFAULT '{}',
    description      TEXT,
    is_public        BOOLEAN     NOT NULL DEFAULT false,
    updated_by       UUID,       -- staff_users.id (FK 후에 추가 or 느슨하게 관리)
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.settings                IS '플랫폼 전역 설정값 (Key-Value)';
COMMENT ON COLUMN public.settings.key            IS '설정 키 (예: max_upload_mb, auto_complete_days)';
COMMENT ON COLUMN public.settings.is_public      IS 'true: 고객 포털에서도 조회 가능';


-- ----------------------------------------------------------------
-- 3-02. staff_users
-- 목적: 내부 운영팀 사용자 (Super Admin / Admin / Manager / Operator)
--       Supabase auth.users 와 1:1 연결
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staff_users (
    id               UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email            TEXT        NOT NULL UNIQUE,
    full_name        TEXT        NOT NULL,
    avatar_url       TEXT,
    staff_role       TEXT        NOT NULL,
    specialty_types  TEXT[]      NOT NULL DEFAULT '{}',
    phone            TEXT,
    timezone         TEXT        NOT NULL DEFAULT 'Asia/Seoul',
    is_active        BOOLEAN     NOT NULL DEFAULT true,
    mfa_enabled      BOOLEAN     NOT NULL DEFAULT false,
    last_login_at    TIMESTAMPTZ,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.staff_users                  IS '내부 운영팀 사용자 테이블 (organization_users와 완전 분리)';
COMMENT ON COLUMN public.staff_users.staff_role       IS 'super_admin | admin | manager | operator';
COMMENT ON COLUMN public.staff_users.specialty_types  IS '담당 콘텐츠 유형 코드 배열 (예: {ai-music, ai-voice})';
COMMENT ON COLUMN public.staff_users.mfa_enabled      IS 'R-04: Super Admin/Admin만 선택 적용';


-- ----------------------------------------------------------------
-- 3-03. plans
-- 목적: SaaS 요금제 정의. 모든 제한값의 기준 테이블
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plans (
    id                       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_code                TEXT        NOT NULL UNIQUE,
    plan_name                TEXT        NOT NULL,
    plan_name_ko             TEXT        NOT NULL,
    description              TEXT,
    monthly_price_krw        INTEGER     NOT NULL DEFAULT 0,
    annual_price_krw         INTEGER     NOT NULL DEFAULT 0,
    monthly_requests         INTEGER     NOT NULL DEFAULT 10,
    storage_gb               DECIMAL(10,2) NOT NULL DEFAULT 5.0,
    max_users                INTEGER     NOT NULL DEFAULT 5,
    max_concurrent_projects  INTEGER     NOT NULL DEFAULT 10,
    ai_credits_monthly       INTEGER     NOT NULL DEFAULT 100,
    max_downloads_per_file   INTEGER     NOT NULL DEFAULT -1,
    default_max_revisions    INTEGER     NOT NULL DEFAULT 2,
    sla_delivery_days        INTEGER     NOT NULL DEFAULT 5,
    support_level            TEXT        NOT NULL DEFAULT 'basic',
    is_public                BOOLEAN     NOT NULL DEFAULT true,
    is_active                BOOLEAN     NOT NULL DEFAULT true,
    sort_order               INTEGER     NOT NULL DEFAULT 0,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.plans                      IS 'SaaS 요금제 정의 (한도값 기준 테이블)';
COMMENT ON COLUMN public.plans.monthly_requests     IS '월 요청 가능 건수 (-1 = 무제한)';
COMMENT ON COLUMN public.plans.max_concurrent_projects IS '동시 진행 프로젝트 수 (-1 = 무제한)';
COMMENT ON COLUMN public.plans.ai_credits_monthly   IS '월 AI 생성 크레딧 (-1 = 무제한)';
COMMENT ON COLUMN public.plans.max_downloads_per_file IS '파일당 최대 다운로드 횟수 (-1 = 무제한)';
COMMENT ON COLUMN public.plans.sla_delivery_days    IS 'SLA 보장 납품 소요 영업일';
COMMENT ON COLUMN public.plans.support_level        IS 'basic | priority | dedicated';


-- ----------------------------------------------------------------
-- 3-04. content_types
-- 목적: AI 콘텐츠 유형 플러그인 정의
--       DB 스키마 변경 없이 신규 유형 추가 가능
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_types (
    type_code                  TEXT        PRIMARY KEY,
    type_name                  TEXT        NOT NULL,
    type_name_en               TEXT        NOT NULL,
    description                TEXT,
    icon                       TEXT,
    is_active                  BOOLEAN     NOT NULL DEFAULT true,
    is_coming_soon             BOOLEAN     NOT NULL DEFAULT false,
    request_form_schema        JSONB       NOT NULL DEFAULT '{}',
    metadata_schema            JSONB       NOT NULL DEFAULT '{}',
    output_formats             TEXT[]      NOT NULL DEFAULT '{}',
    default_max_revisions      INTEGER     NOT NULL DEFAULT 2,
    estimated_turnaround_days  INTEGER,
    sort_order                 INTEGER     NOT NULL DEFAULT 0,
    created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.content_types                     IS 'AI 콘텐츠 유형 플러그인 정의 (JSONB 스키마 기반 확장)';
COMMENT ON COLUMN public.content_types.type_code           IS '슬러그 (ai-music | ai-voice | ai-script | ...)';
COMMENT ON COLUMN public.content_types.request_form_schema IS '요청 브리프 폼 필드 정의 (JSON Schema Draft-7 기반)';
COMMENT ON COLUMN public.content_types.metadata_schema     IS '결과물 파일 메타데이터 구조 정의 (file_metadata JSONB 기준)';


-- ----------------------------------------------------------------
-- 3-05. organizations
-- 목적: 서비스를 구독하는 고객 조직 (기업, 기관, 연구소 등)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organizations (
    id                     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name                   TEXT        NOT NULL,
    slug                   TEXT        NOT NULL UNIQUE,
    business_type          TEXT,
    logo_url               TEXT,
    account_manager_id     UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,
    primary_contact_name   TEXT,
    primary_contact_email  TEXT,
    primary_contact_phone  TEXT,
    is_active              BOOLEAN     NOT NULL DEFAULT true,
    notes                  TEXT,
    deleted_at             TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.organizations                   IS '고객 조직 (고객 포털 접근 단위)';
COMMENT ON COLUMN public.organizations.slug              IS 'URL 식별자 (소문자-하이픈, UNIQUE)';
COMMENT ON COLUMN public.organizations.account_manager_id IS '전담 운영 매니저 (staff_users)';
COMMENT ON COLUMN public.organizations.notes             IS '운영팀 내부 메모 — 고객 미노출';


-- ----------------------------------------------------------------
-- 3-06. org_subscriptions
-- 목적: 조직별 구독 플랜 현황. 조직당 활성 구독 1개 원칙
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.org_subscriptions (
    id                       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id          UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
    plan_id                  UUID        NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
    status                   TEXT        NOT NULL DEFAULT 'active',
    started_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at               TIMESTAMPTZ,
    custom_monthly_requests  INTEGER,
    custom_max_revisions     INTEGER,
    custom_storage_gb        DECIMAL(10,2),
    custom_max_users         INTEGER,
    notes                    TEXT,
    created_by               UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.org_subscriptions                      IS '조직별 구독 현황';
COMMENT ON COLUMN public.org_subscriptions.status               IS 'active | suspended | expired | cancelled';
COMMENT ON COLUMN public.org_subscriptions.expires_at           IS 'NULL = 무기한';
COMMENT ON COLUMN public.org_subscriptions.custom_monthly_requests IS '플랜 기본값 오버라이드 (협약 조직용)';


-- ----------------------------------------------------------------
-- 3-07. usage_limits
-- 목적: 특정 시점의 조직 제한값 스냅샷 (plans 변경 시 과거 기준 보존)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.usage_limits (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id  UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subscription_id  UUID        NOT NULL REFERENCES public.org_subscriptions(id) ON DELETE CASCADE,
    limit_type       TEXT        NOT NULL,
    limit_value      INTEGER     NOT NULL DEFAULT -1,
    reset_period     TEXT        NOT NULL DEFAULT 'monthly',
    effective_from   TIMESTAMPTZ NOT NULL DEFAULT now(),
    effective_until  TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.usage_limits                IS '플랜별 제한값 스냅샷 (과거 기준 보존)';
COMMENT ON COLUMN public.usage_limits.limit_type     IS 'monthly_requests | storage_gb | users | projects | ai_credits | downloads | revisions';
COMMENT ON COLUMN public.usage_limits.limit_value    IS '제한값 (-1 = 무제한)';
COMMENT ON COLUMN public.usage_limits.reset_period   IS 'monthly | annual | never';
COMMENT ON COLUMN public.usage_limits.effective_until IS 'NULL = 현재 유효';


-- ----------------------------------------------------------------
-- 3-08. organization_users
-- 목적: 고객 조직 구성원 계정 (staff_users와 완전히 분리된 테이블)
--       Supabase auth.users와 1:1 연결
-- NOTE: invited_by는 polymorphic (staff 또는 org_user가 초대 가능)
--       DB FK 없이 app 레벨에서 관리
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organization_users (
    id               UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id  UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    email            TEXT        NOT NULL,
    full_name        TEXT        NOT NULL,
    avatar_url       TEXT,
    org_role         TEXT        NOT NULL DEFAULT 'org_member',
    invited_by       UUID,
    invited_by_type  TEXT,
    invited_at       TIMESTAMPTZ,
    joined_at        TIMESTAMPTZ,
    is_active        BOOLEAN     NOT NULL DEFAULT true,
    last_login_at    TIMESTAMPTZ,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, email)
);

COMMENT ON TABLE  public.organization_users                 IS '고객 조직 구성원 (staff_users와 완전 분리)';
COMMENT ON COLUMN public.organization_users.org_role        IS 'org_owner | org_admin | org_member | viewer';
COMMENT ON COLUMN public.organization_users.invited_by      IS '초대자 UUID (polymorphic: staff 또는 org_user)';
COMMENT ON COLUMN public.organization_users.invited_by_type IS 'staff | org_user';


-- ----------------------------------------------------------------
-- 3-09. projects
-- 목적: 콘텐츠 요청 1건의 전 주기(Draft→Archived) 추적
--       final_version_id FK는 content_versions 생성 후 ALTER TABLE로 추가
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
    id                       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id          UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
    requester_id             UUID        NOT NULL REFERENCES public.organization_users(id) ON DELETE RESTRICT,
    content_type_id          TEXT        NOT NULL REFERENCES public.content_types(type_code) ON DELETE RESTRICT,
    primary_assignee_id      UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,

    -- 기본 정보
    title                    TEXT        NOT NULL,
    status                   TEXT        NOT NULL DEFAULT 'DRAFT',
    priority                 TEXT        NOT NULL DEFAULT 'normal',

    -- SLA / 납품 일정 (5개 날짜 필드)
    requested_due_date       DATE,
    estimated_delivery_date  DATE,
    promised_delivery_date   DATE,
    delivered_at             TIMESTAMPTZ,
    completed_at             TIMESTAMPTZ,
    sla_status               TEXT        NOT NULL DEFAULT 'NORMAL',

    -- 수정 횟수 관리
    current_revision_count   INTEGER     NOT NULL DEFAULT 0,
    max_revisions            INTEGER     NOT NULL DEFAULT 2,

    -- 최종 버전 (circular FK → ALTER TABLE로 후에 추가)
    final_version_id         UUID,

    -- 취소 정보
    cancelled_at             TIMESTAMPTZ,
    cancelled_by             UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,
    cancellation_reason      TEXT,

    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.projects                         IS '프로젝트 전 주기 관리 (DRAFT → ARCHIVED)';
COMMENT ON COLUMN public.projects.status                  IS '14개 상태: DRAFT|SUBMITTED|PENDING_INFO|ACCEPTED|PLANNING|IN_PRODUCTION|INTERNAL_REVIEW|CLIENT_REVIEW|REVISION_REQUESTED|APPROVED|DELIVERED|COMPLETED|ARCHIVED|CANCELLED';
COMMENT ON COLUMN public.projects.priority                IS 'low | normal | high | urgent';
COMMENT ON COLUMN public.projects.requested_due_date      IS '고객이 원하는 납품 희망일';
COMMENT ON COLUMN public.projects.estimated_delivery_date IS '운영팀 1차 예측 납품 예정일';
COMMENT ON COLUMN public.projects.promised_delivery_date  IS '고객에게 공식 약속한 납품 예정일';
COMMENT ON COLUMN public.projects.sla_status              IS 'NORMAL | DUE_SOON | OVERDUE | DELIVERED';
COMMENT ON COLUMN public.projects.max_revisions           IS '구독 플랜 기반 이 프로젝트의 최대 수정 허용 횟수';
COMMENT ON COLUMN public.projects.final_version_id        IS '최종 납품 버전 (FK → content_versions.id, 후에 추가)';


-- ----------------------------------------------------------------
-- 3-10. content_requests
-- 목적: 고객이 제출한 요청 브리프 (DRAFT 자동 저장 포함)
--       하나의 project에 여러 버전의 요청(재제출) 존재 가능
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_requests (
    id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id        UUID        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    content_type_id   TEXT        NOT NULL REFERENCES public.content_types(type_code) ON DELETE RESTRICT,
    submitted_by      UUID        NOT NULL REFERENCES public.organization_users(id) ON DELETE RESTRICT,

    -- DRAFT 자동 저장 구조
    status            TEXT        NOT NULL DEFAULT 'DRAFT',
    draft_data        JSONB       NOT NULL DEFAULT '{}',
    autosaved_at      TIMESTAMPTZ,

    -- 제출된 브리프
    brief_data        JSONB       NOT NULL DEFAULT '{}',
    additional_info   TEXT,
    submitted_at      TIMESTAMPTZ,

    -- 재제출 버전 (PENDING_INFO 후 재제출 시 증가)
    version           INTEGER     NOT NULL DEFAULT 1,

    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.content_requests             IS '고객 요청 브리프 (DRAFT 자동 저장 + 제출 이력)';
COMMENT ON COLUMN public.content_requests.status      IS 'DRAFT | SUBMITTED | PENDING_INFO | ACCEPTED';
COMMENT ON COLUMN public.content_requests.draft_data  IS 'DRAFT 상태 자동 저장 데이터 (30초 인터벌)';
COMMENT ON COLUMN public.content_requests.brief_data  IS '제출된 최종 브리프 (content_type.request_form_schema 기반)';
COMMENT ON COLUMN public.content_requests.version     IS '재제출 횟수 (PENDING_INFO 후 수정 재제출 시 +1)';


-- ----------------------------------------------------------------
-- 3-11. content_outputs
-- 목적: 운영팀이 제작한 결과물 단위
--       하나의 프로젝트에서 여러 번의 제작 사이클이 발생할 수 있음
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_outputs (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id       UUID        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    request_id       UUID        NOT NULL REFERENCES public.content_requests(id) ON DELETE CASCADE,
    output_number    INTEGER     NOT NULL DEFAULT 1,
    title            TEXT,
    description      TEXT,
    created_by       UUID        NOT NULL REFERENCES public.staff_users(id) ON DELETE RESTRICT,
    is_final         BOOLEAN     NOT NULL DEFAULT false,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.content_outputs              IS '운영팀 결과물 제작 단위 (한 프로젝트에 N개 가능)';
COMMENT ON COLUMN public.content_outputs.output_number IS '이 프로젝트의 N번째 결과물 (자동 증가)';
COMMENT ON COLUMN public.content_outputs.is_final      IS 'true: 최종 납품 결과물';


-- ----------------------------------------------------------------
-- 3-12. content_versions
-- 목적: 결과물의 파일 버전 이력
--       각 버전 = 하나 이상의 files (version_id FK로 연결)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_versions (
    id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    output_id      UUID        NOT NULL REFERENCES public.content_outputs(id) ON DELETE CASCADE,
    project_id     UUID        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    version_number INTEGER     NOT NULL DEFAULT 1,
    label          TEXT,
    notes          TEXT,
    uploaded_by    UUID        NOT NULL REFERENCES public.staff_users(id) ON DELETE RESTRICT,
    is_published   BOOLEAN     NOT NULL DEFAULT false,
    published_at   TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.content_versions               IS '결과물 버전 이력 (각 버전에 N개의 files 연결)';
COMMENT ON COLUMN public.content_versions.version_number IS '이 output의 N번째 버전';
COMMENT ON COLUMN public.content_versions.is_published   IS 'true: 고객에게 공개 (CLIENT_REVIEW 전환 시 true)';


-- ----------------------------------------------------------------
-- 3-13. files
-- 목적: 플랫폼 모든 파일의 단일 관리 테이블
--
-- file_purpose별 연결 전략:
--   'output'            → content_version_id (FK)
--   'reference'         → content_request_id (FK)
--   'revision_attachment'→ revision_attachments 중간 테이블
--   'avatar'            → standalone
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.files (
    id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id       UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,

    -- 업로더 (polymorphic: FK 없이 app 레벨 보장)
    uploaded_by           UUID        NOT NULL,
    uploader_type         TEXT        NOT NULL,

    -- 파일 목적 및 소유 엔티티
    file_purpose          TEXT        NOT NULL,
    content_version_id    UUID        REFERENCES public.content_versions(id) ON DELETE SET NULL,
    content_request_id    UUID        REFERENCES public.content_requests(id) ON DELETE SET NULL,

    -- 파일 정보
    file_name             TEXT        NOT NULL,
    storage_path          TEXT        NOT NULL,
    storage_bucket        TEXT        NOT NULL DEFAULT 'project-files',
    file_size_bytes       BIGINT      NOT NULL DEFAULT 0,
    mime_type             TEXT        NOT NULL,

    -- 유형별 메타데이터 (JSONB)
    file_metadata         JSONB       NOT NULL DEFAULT '{}',

    -- 납품 및 공개 상태
    is_final_deliverable  BOOLEAN     NOT NULL DEFAULT false,
    is_published          BOOLEAN     NOT NULL DEFAULT false,
    published_at          TIMESTAMPTZ,

    -- 만료 (Phase 2 배치 작업이 expires_at 기준으로 Storage 삭제)
    expires_at            TIMESTAMPTZ,

    -- 소프트 삭제
    is_deleted            BOOLEAN     NOT NULL DEFAULT false,
    deleted_at            TIMESTAMPTZ,
    deleted_by            UUID,
    deleted_by_type       TEXT,

    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.files                        IS '플랫폼 모든 파일 통합 관리 (output/reference/revision/avatar)';
COMMENT ON COLUMN public.files.uploader_type          IS 'staff | org_user';
COMMENT ON COLUMN public.files.file_purpose           IS 'output | reference | revision_attachment | avatar | prompt_asset';
COMMENT ON COLUMN public.files.file_metadata          IS '콘텐츠 유형별 메타데이터 JSONB (음악:duration/bpm/key, 영상:resolution/fps, 이미지:width/height 등)';
COMMENT ON COLUMN public.files.storage_path           IS 'Supabase Storage 경로 ({org_id}/{project_id}/{version_id}/{filename})';
COMMENT ON COLUMN public.files.expires_at             IS 'NULL = 영구 보관. Phase 2에서 배치 처리';
COMMENT ON COLUMN public.files.deleted_by_type        IS '파일 삭제자 타입 (staff | org_user)';


-- ----------------------------------------------------------------
-- 3-14. 순환 FK 처리 — ALTER TABLE 추가
-- ----------------------------------------------------------------

-- projects.final_version_id → content_versions.id
ALTER TABLE public.projects
    ADD CONSTRAINT fk_projects_final_version
    FOREIGN KEY (final_version_id)
    REFERENCES public.content_versions(id)
    ON DELETE SET NULL;

-- settings.updated_by → staff_users.id
-- (settings이 staff_users보다 먼저 생성되므로 staff_users 생성 후 여기서 추가)
ALTER TABLE public.settings
    ADD CONSTRAINT fk_settings_updated_by
    FOREIGN KEY (updated_by) REFERENCES public.staff_users(id) ON DELETE SET NULL;


-- ----------------------------------------------------------------
-- 3-15. usage_records
-- 목적: 조직의 실제 사용량 기록 (요청 건수, 스토리지, 크레딧 등)
--       related_file_id FK는 files 생성 후 ALTER로 추가됨
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.usage_records (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id  UUID        NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
    plan_id          UUID        REFERENCES public.plans(id) ON DELETE SET NULL,
    usage_type       TEXT        NOT NULL,
    usage_amount     DECIMAL(15,4) NOT NULL DEFAULT 0,
    billing_period   TEXT        NOT NULL,
    related_project_id UUID      REFERENCES public.projects(id) ON DELETE SET NULL,
    related_file_id  UUID,       -- FK → files.id (ALTER TABLE로 추가)
    metadata         JSONB       NOT NULL DEFAULT '{}',
    recorded_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.usage_records               IS '조직 사용량 기록 (불변 로그)';
COMMENT ON COLUMN public.usage_records.usage_type    IS 'request | storage_upload | storage_delete | ai_credit | download | revision';
COMMENT ON COLUMN public.usage_records.usage_amount  IS '건수 또는 GB 등 (usage_type에 따라 단위 상이)';
COMMENT ON COLUMN public.usage_records.billing_period IS '청구 기간 (YYYY-MM 형식)';

-- files 생성 후 FK 추가
ALTER TABLE public.usage_records
    ADD CONSTRAINT fk_usage_records_file
    FOREIGN KEY (related_file_id)
    REFERENCES public.files(id)
    ON DELETE SET NULL;


-- ----------------------------------------------------------------
-- 3-16. revision_requests
-- 목적: 고객의 공식 수정 요청. 수정 횟수 카운팅의 기준 단위
--       max_revisions 초과 시 app 레벨에서 생성 거부
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.revision_requests (
    id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id        UUID        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    version_id        UUID        NOT NULL REFERENCES public.content_versions(id) ON DELETE RESTRICT,
    requested_by      UUID        NOT NULL REFERENCES public.organization_users(id) ON DELETE RESTRICT,
    revision_number   INTEGER     NOT NULL DEFAULT 1,
    description       TEXT        NOT NULL,
    status            TEXT        NOT NULL DEFAULT 'pending',
    acknowledged_by   UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,
    acknowledged_at   TIMESTAMPTZ,
    resolved_at       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.revision_requests                IS '공식 수정 요청 (횟수 카운팅 기준 단위)';
COMMENT ON COLUMN public.revision_requests.revision_number IS '이 프로젝트의 N번째 수정 요청';
COMMENT ON COLUMN public.revision_requests.status         IS 'pending | acknowledged | in_progress | resolved';


-- ----------------------------------------------------------------
-- 3-17. revision_attachments
-- 목적: 수정 요청과 파일의 중간 연결 테이블
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.revision_attachments (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    revision_request_id  UUID        NOT NULL REFERENCES public.revision_requests(id) ON DELETE CASCADE,
    file_id              UUID        NOT NULL REFERENCES public.files(id) ON DELETE RESTRICT,
    sort_order           INTEGER     NOT NULL DEFAULT 0,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (revision_request_id, file_id)
);

COMMENT ON TABLE public.revision_attachments IS '수정 요청 ↔ 파일 연결 (정규화된 첨부파일 관리)';


-- ----------------------------------------------------------------
-- 3-18. comments
-- 목적: 프로젝트 커뮤니케이션 통합 (외부 공개 + 내부 메모)
--       author_id는 polymorphic (staff 또는 org_user)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.comments (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id   UUID        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,

    -- 작성자 (polymorphic: FK 없이 app 레벨 보장)
    author_id    UUID        NOT NULL,
    author_type  TEXT        NOT NULL,

    -- 답글
    parent_id    UUID        REFERENCES public.comments(id) ON DELETE SET NULL,

    -- 내용
    body         TEXT        NOT NULL,
    is_internal  BOOLEAN     NOT NULL DEFAULT false,
    is_edited    BOOLEAN     NOT NULL DEFAULT false,

    -- 소프트 삭제
    deleted_at   TIMESTAMPTZ,

    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.comments             IS '프로젝트 커뮤니케이션 (외부 댓글 + 내부 메모 통합)';
COMMENT ON COLUMN public.comments.author_type IS 'staff | org_user';
COMMENT ON COLUMN public.comments.is_internal IS 'true: 운영팀 내부 메모 — RLS로 고객 접근 차단 필수';


-- ----------------------------------------------------------------
-- 3-19. activity_logs
-- 목적: 플랫폼 전체 감사 로그 (불변, 하드 삭제 금지)
--       actor_id는 polymorphic (staff / org_user / system)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id         UUID,
    actor_type       TEXT        NOT NULL DEFAULT 'system',
    action_code      TEXT        NOT NULL,
    action_category  TEXT,
    resource_type    TEXT,
    resource_id      UUID,
    organization_id  UUID        REFERENCES public.organizations(id) ON DELETE SET NULL,
    project_id       UUID        REFERENCES public.projects(id) ON DELETE SET NULL,
    before_state     JSONB,
    after_state      JSONB,
    metadata         JSONB       NOT NULL DEFAULT '{}',
    ip_address       INET,
    user_agent       TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.activity_logs              IS '감사 로그 (불변 — 하드 삭제 절대 금지)';
COMMENT ON COLUMN public.activity_logs.actor_type   IS 'staff | org_user | system';
COMMENT ON COLUMN public.activity_logs.action_code  IS '액션 코드 (예: project.status_changed, file.uploaded, user.invited)';
COMMENT ON COLUMN public.activity_logs.before_state IS '상태 변경 전 값 (JSONB)';
COMMENT ON COLUMN public.activity_logs.after_state  IS '상태 변경 후 값 (JSONB)';


-- ----------------------------------------------------------------
-- 3-20. notifications
-- 목적: 사용자별 인앱 알림 메시지
--       recipient_id는 polymorphic (staff 또는 org_user)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id        UUID        NOT NULL,
    recipient_type      TEXT        NOT NULL,
    notification_type   TEXT        NOT NULL,
    title               TEXT        NOT NULL,
    body                TEXT        NOT NULL,
    action_url          TEXT,
    related_project_id  UUID        REFERENCES public.projects(id) ON DELETE SET NULL,
    is_read             BOOLEAN     NOT NULL DEFAULT false,
    read_at             TIMESTAMPTZ,
    email_sent          BOOLEAN     NOT NULL DEFAULT false,
    email_sent_at       TIMESTAMPTZ,
    deleted_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.notifications                  IS '인앱 알림 (30일 후 읽은 알림 자동 삭제 — Phase 2)';
COMMENT ON COLUMN public.notifications.recipient_type   IS 'staff | org_user';
COMMENT ON COLUMN public.notifications.notification_type IS '알림 유형 (예: project.status_changed, delivery.completed, revision.received)';


-- ----------------------------------------------------------------
-- 3-21. prompt_templates
-- 목적: 콘텐츠 유형별 AI 생성 프롬프트 관리
--       고객 미노출 — 운영팀 전용
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.prompt_templates (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type_id  TEXT        NOT NULL REFERENCES public.content_types(type_code) ON DELETE CASCADE,
    name             TEXT        NOT NULL,
    description      TEXT,
    prompt_body      TEXT        NOT NULL,
    variables        JSONB       NOT NULL DEFAULT '[]',
    is_active        BOOLEAN     NOT NULL DEFAULT true,
    version          INTEGER     NOT NULL DEFAULT 1,
    created_by       UUID        REFERENCES public.staff_users(id) ON DELETE SET NULL,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.prompt_templates          IS 'AI 생성 프롬프트 템플릿 (운영팀 전용 — 고객 미노출)';
COMMENT ON COLUMN public.prompt_templates.prompt_body IS '프롬프트 내용 ({{variable}} 플레이스홀더 포함)';
COMMENT ON COLUMN public.prompt_templates.variables   IS '사용 가능한 변수 목록 [{"key":"mood","label":"분위기"}]';



-- ================================================================
-- SECTION 4 : CHECK 제약조건
-- ================================================================

-- ─── staff_users ───────────────────────────────────────────────
ALTER TABLE public.staff_users
    ADD CONSTRAINT chk_staff_role
    CHECK (staff_role IN ('super_admin', 'admin', 'manager', 'operator'));

-- ─── plans ─────────────────────────────────────────────────────
ALTER TABLE public.plans
    ADD CONSTRAINT chk_plans_support_level
    CHECK (support_level IN ('basic', 'priority', 'dedicated'));

-- ─── org_subscriptions ─────────────────────────────────────────
ALTER TABLE public.org_subscriptions
    ADD CONSTRAINT chk_subscription_status
    CHECK (status IN ('active', 'suspended', 'expired', 'cancelled'));

-- ─── usage_limits ──────────────────────────────────────────────
ALTER TABLE public.usage_limits
    ADD CONSTRAINT chk_usage_limit_type
    CHECK (limit_type IN (
        'monthly_requests', 'storage_gb', 'users',
        'projects', 'ai_credits', 'downloads', 'revisions'
    ));

ALTER TABLE public.usage_limits
    ADD CONSTRAINT chk_usage_reset_period
    CHECK (reset_period IN ('monthly', 'annual', 'never'));

-- ─── organization_users ────────────────────────────────────────
ALTER TABLE public.organization_users
    ADD CONSTRAINT chk_org_role
    CHECK (org_role IN ('org_owner', 'org_admin', 'org_member', 'viewer'));

ALTER TABLE public.organization_users
    ADD CONSTRAINT chk_invited_by_type
    CHECK (invited_by_type IN ('staff', 'org_user') OR invited_by_type IS NULL);

-- ─── projects ──────────────────────────────────────────────────
ALTER TABLE public.projects
    ADD CONSTRAINT chk_project_status
    CHECK (status IN (
        'DRAFT', 'SUBMITTED', 'PENDING_INFO', 'ACCEPTED',
        'PLANNING', 'IN_PRODUCTION', 'INTERNAL_REVIEW',
        'CLIENT_REVIEW', 'REVISION_REQUESTED', 'APPROVED',
        'DELIVERED', 'COMPLETED', 'ARCHIVED', 'CANCELLED'
    ));

ALTER TABLE public.projects
    ADD CONSTRAINT chk_project_priority
    CHECK (priority IN ('low', 'normal', 'high', 'urgent'));

ALTER TABLE public.projects
    ADD CONSTRAINT chk_project_sla_status
    CHECK (sla_status IN ('NORMAL', 'DUE_SOON', 'OVERDUE', 'DELIVERED'));

-- ─── content_requests ──────────────────────────────────────────
ALTER TABLE public.content_requests
    ADD CONSTRAINT chk_content_request_status
    CHECK (status IN ('DRAFT', 'SUBMITTED', 'PENDING_INFO', 'ACCEPTED'));

-- ─── usage_records ─────────────────────────────────────────────
ALTER TABLE public.usage_records
    ADD CONSTRAINT chk_usage_type
    CHECK (usage_type IN (
        'request', 'storage_upload', 'storage_delete',
        'ai_credit', 'download', 'revision'
    ));

ALTER TABLE public.usage_records
    ADD CONSTRAINT chk_billing_period_format
    CHECK (billing_period ~ '^\d{4}-\d{2}$');

-- ─── revision_requests ─────────────────────────────────────────
ALTER TABLE public.revision_requests
    ADD CONSTRAINT chk_revision_status
    CHECK (status IN ('pending', 'acknowledged', 'in_progress', 'resolved'));

-- ─── comments ──────────────────────────────────────────────────
ALTER TABLE public.comments
    ADD CONSTRAINT chk_comment_author_type
    CHECK (author_type IN ('staff', 'org_user'));

-- ─── activity_logs ─────────────────────────────────────────────
ALTER TABLE public.activity_logs
    ADD CONSTRAINT chk_actor_type
    CHECK (actor_type IN ('staff', 'org_user', 'system'));

ALTER TABLE public.activity_logs
    ADD CONSTRAINT chk_action_category
    CHECK (action_category IN (
        'project', 'file', 'user', 'billing', 'system', 'revision', 'comment'
    ) OR action_category IS NULL);

-- ─── notifications ─────────────────────────────────────────────
ALTER TABLE public.notifications
    ADD CONSTRAINT chk_notification_recipient_type
    CHECK (recipient_type IN ('staff', 'org_user'));

-- ─── files ─────────────────────────────────────────────────────
ALTER TABLE public.files
    ADD CONSTRAINT chk_file_purpose
    CHECK (file_purpose IN (
        'output', 'reference', 'revision_attachment', 'avatar', 'prompt_asset'
    ));

ALTER TABLE public.files
    ADD CONSTRAINT chk_file_uploader_type
    CHECK (uploader_type IN ('staff', 'org_user'));

-- 목적별 연결 일관성: output 파일은 content_version_id 필수
ALTER TABLE public.files
    ADD CONSTRAINT chk_output_needs_version
    CHECK (
        file_purpose != 'output'
        OR content_version_id IS NOT NULL
    );

ALTER TABLE public.files
    ADD CONSTRAINT chk_file_deleted_by_type
    CHECK (deleted_by_type IN ('staff', 'org_user') OR deleted_by_type IS NULL);

-- ─── content_outputs / content_versions ────────────────────────────────────
ALTER TABLE public.content_outputs
    ADD CONSTRAINT uq_output_number_per_project
    UNIQUE (project_id, output_number);

ALTER TABLE public.content_versions
    ADD CONSTRAINT uq_version_number_per_output
    UNIQUE (output_id, version_number);



-- ================================================================
-- SECTION 5 : 인덱스
-- ================================================================

-- ─── staff_users ───────────────────────────────────────────────
CREATE INDEX idx_staff_users_role        ON public.staff_users (staff_role) WHERE deleted_at IS NULL;
CREATE INDEX idx_staff_users_active      ON public.staff_users (is_active)  WHERE deleted_at IS NULL;

-- ─── organizations ─────────────────────────────────────────────
CREATE INDEX idx_organizations_slug      ON public.organizations (slug);
CREATE INDEX idx_organizations_active    ON public.organizations (is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_organizations_manager   ON public.organizations (account_manager_id);

-- ─── org_subscriptions ─────────────────────────────────────────
CREATE INDEX idx_org_subscriptions_org    ON public.org_subscriptions (organization_id);
CREATE INDEX idx_org_subscriptions_status ON public.org_subscriptions (status);
-- 조직당 활성 구독 1개 유니크 인덱스
CREATE UNIQUE INDEX idx_org_subscriptions_active_unique
    ON public.org_subscriptions (organization_id)
    WHERE status = 'active';

-- ─── usage_limits ──────────────────────────────────────────────
CREATE INDEX idx_usage_limits_org         ON public.usage_limits (organization_id);
CREATE INDEX idx_usage_limits_type        ON public.usage_limits (limit_type);
CREATE INDEX idx_usage_limits_effective   ON public.usage_limits (effective_from, effective_until);

-- ─── organization_users ────────────────────────────────────────
CREATE INDEX idx_org_users_org_id    ON public.organization_users (organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_org_users_email     ON public.organization_users (email)           WHERE deleted_at IS NULL;
CREATE INDEX idx_org_users_role      ON public.organization_users (org_role)        WHERE deleted_at IS NULL;

-- ─── projects ──────────────────────────────────────────────────
CREATE INDEX idx_projects_org_id       ON public.projects (organization_id);
CREATE INDEX idx_projects_status       ON public.projects (status);
CREATE INDEX idx_projects_requester    ON public.projects (requester_id);
CREATE INDEX idx_projects_assignee     ON public.projects (primary_assignee_id);
CREATE INDEX idx_projects_content_type ON public.projects (content_type_id);
CREATE INDEX idx_projects_priority     ON public.projects (priority);
CREATE INDEX idx_projects_sla_status   ON public.projects (sla_status);
CREATE INDEX idx_projects_promised_date ON public.projects (promised_delivery_date);
-- 복합: 조직별 상태 조회 (가장 빈번한 쿼리)
CREATE INDEX idx_projects_org_status   ON public.projects (organization_id, status);
-- 복합: 운영팀 전체 프로젝트 목록 (상태 + 우선순위)
CREATE INDEX idx_projects_status_priority ON public.projects (status, priority);

-- ─── content_requests ──────────────────────────────────────────
CREATE INDEX idx_content_requests_project ON public.content_requests (project_id);
CREATE INDEX idx_content_requests_status  ON public.content_requests (status);
CREATE INDEX idx_content_requests_submitter ON public.content_requests (submitted_by);

-- ─── content_outputs ───────────────────────────────────────────
CREATE INDEX idx_content_outputs_project ON public.content_outputs (project_id);
CREATE INDEX idx_content_outputs_request ON public.content_outputs (request_id);

-- ─── content_versions ──────────────────────────────────────────
CREATE INDEX idx_content_versions_output    ON public.content_versions (output_id);
CREATE INDEX idx_content_versions_project   ON public.content_versions (project_id);
CREATE INDEX idx_content_versions_published ON public.content_versions (is_published) WHERE is_published = true;

-- ─── files ─────────────────────────────────────────────────────
CREATE INDEX idx_files_org_id      ON public.files (organization_id) WHERE is_deleted = false;
CREATE INDEX idx_files_version_id  ON public.files (content_version_id) WHERE is_deleted = false;
CREATE INDEX idx_files_request_id  ON public.files (content_request_id) WHERE is_deleted = false;
CREATE INDEX idx_files_purpose     ON public.files (file_purpose)       WHERE is_deleted = false;
CREATE INDEX idx_files_deliverable ON public.files (is_final_deliverable) WHERE is_final_deliverable = true;
CREATE INDEX idx_files_expires     ON public.files (expires_at)         WHERE expires_at IS NOT NULL;

-- ─── usage_records ─────────────────────────────────────────────
CREATE INDEX idx_usage_records_org         ON public.usage_records (organization_id);
CREATE INDEX idx_usage_records_period      ON public.usage_records (billing_period);
CREATE INDEX idx_usage_records_type        ON public.usage_records (usage_type);
CREATE INDEX idx_usage_records_org_period  ON public.usage_records (organization_id, billing_period);
CREATE INDEX idx_usage_records_project     ON public.usage_records (related_project_id);

-- ─── revision_requests ─────────────────────────────────────────
CREATE INDEX idx_revision_requests_project ON public.revision_requests (project_id);
CREATE INDEX idx_revision_requests_status  ON public.revision_requests (status);
CREATE INDEX idx_revision_requests_version ON public.revision_requests (version_id);

-- ─── comments ──────────────────────────────────────────────────
CREATE INDEX idx_comments_project   ON public.comments (project_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_comments_author    ON public.comments (author_id, author_type);
CREATE INDEX idx_comments_internal  ON public.comments (project_id, is_internal) WHERE deleted_at IS NULL;
CREATE INDEX idx_comments_parent    ON public.comments (parent_id) WHERE parent_id IS NOT NULL;

-- ─── activity_logs ─────────────────────────────────────────────
CREATE INDEX idx_activity_logs_project  ON public.activity_logs (project_id);
CREATE INDEX idx_activity_logs_org      ON public.activity_logs (organization_id);
CREATE INDEX idx_activity_logs_actor    ON public.activity_logs (actor_id, actor_type);
CREATE INDEX idx_activity_logs_action   ON public.activity_logs (action_code);
CREATE INDEX idx_activity_logs_created  ON public.activity_logs (created_at DESC);
-- 복합: 프로젝트 타임라인 조회
CREATE INDEX idx_activity_logs_project_time ON public.activity_logs (project_id, created_at DESC);

-- ─── notifications ─────────────────────────────────────────────
CREATE INDEX idx_notifications_recipient   ON public.notifications (recipient_id, recipient_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_notifications_unread      ON public.notifications (recipient_id, is_read) WHERE is_read = false AND deleted_at IS NULL;
CREATE INDEX idx_notifications_project     ON public.notifications (related_project_id);

-- ─── prompt_templates ──────────────────────────────────────────
CREATE INDEX idx_prompt_templates_type   ON public.prompt_templates (content_type_id) WHERE deleted_at IS NULL AND is_active = true;



-- ================================================================
-- SECTION 6 : updated_at 자동 갱신 트리거
-- ================================================================

-- 트리거를 적용할 테이블 목록 (updated_at 컬럼 있는 테이블)
-- settings, staff_users, plans, content_types, organizations,
-- org_subscriptions, organization_users, projects,
-- content_requests, content_outputs, content_versions,
-- files, revision_requests, comments, prompt_templates

CREATE OR REPLACE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON public.settings
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_staff_users_updated_at
    BEFORE UPDATE ON public.staff_users
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_plans_updated_at
    BEFORE UPDATE ON public.plans
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_content_types_updated_at
    BEFORE UPDATE ON public.content_types
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_organizations_updated_at
    BEFORE UPDATE ON public.organizations
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_org_subscriptions_updated_at
    BEFORE UPDATE ON public.org_subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_organization_users_updated_at
    BEFORE UPDATE ON public.organization_users
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_content_requests_updated_at
    BEFORE UPDATE ON public.content_requests
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_content_outputs_updated_at
    BEFORE UPDATE ON public.content_outputs
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_content_versions_updated_at
    BEFORE UPDATE ON public.content_versions
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_files_updated_at
    BEFORE UPDATE ON public.files
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_revision_requests_updated_at
    BEFORE UPDATE ON public.revision_requests
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_comments_updated_at
    BEFORE UPDATE ON public.comments
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

CREATE OR REPLACE TRIGGER trg_prompt_templates_updated_at
    BEFORE UPDATE ON public.prompt_templates
    FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();



-- ================================================================
-- SECTION 7 : Seed 데이터
-- ================================================================

-- ─── 7-1. plans (기본 요금제 3종) ─────────────────────────────
INSERT INTO public.plans (
    plan_code, plan_name, plan_name_ko, description,
    monthly_price_krw, annual_price_krw,
    monthly_requests, storage_gb, max_users,
    max_concurrent_projects, ai_credits_monthly,
    max_downloads_per_file, default_max_revisions,
    sla_delivery_days, support_level,
    is_public, is_active, sort_order
) VALUES
(
    'starter',
    'Starter',
    '스타터',
    '소규모 팀을 위한 기본 플랜',
    299000, 2990000,
    10, 5.00, 5,
    5, 100,
    -1, 2,
    5, 'basic',
    true, true, 1
),
(
    'professional',
    'Professional',
    '프로페셔널',
    '성장하는 조직을 위한 표준 플랜',
    790000, 7900000,
    30, 30.00, 20,
    -1, 500,
    -1, 3,
    3, 'priority',
    true, true, 2
),
(
    'enterprise',
    'Enterprise',
    '엔터프라이즈',
    '대규모 조직을 위한 맞춤형 플랜',
    0, 0,
    -1, 200.00, -1,
    -1, -1,
    -1, 5,
    2, 'dedicated',
    false, true, 3
);


-- ─── 7-2. content_types (AI 음악 / AI 음성 / AI 스크립트) ──────

-- AI 음악
INSERT INTO public.content_types (
    type_code, type_name, type_name_en, description,
    is_active, is_coming_soon,
    request_form_schema, metadata_schema,
    output_formats, default_max_revisions,
    estimated_turnaround_days, sort_order
) VALUES (
    'ai-music',
    'AI 음악',
    'AI Music',
    '기업 홍보, 행사 BGM, 광고 음악 등 맞춤형 AI 음악 제작',
    true, false,
    '{
        "sections": [
            {
                "key": "basic",
                "title": "기본 정보",
                "fields": [
                    {
                        "key": "purpose",
                        "label": "제작 목적",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "corporate_promo", "label": "기업 홍보"},
                            {"value": "event_bgm",       "label": "행사 BGM"},
                            {"value": "advertisement",   "label": "광고 음악"},
                            {"value": "broadcast",       "label": "방송 음악"},
                            {"value": "other",           "label": "기타"}
                        ]
                    },
                    {
                        "key": "mood",
                        "label": "분위기",
                        "type": "multi-select",
                        "required": true,
                        "options": [
                            {"value": "bright",     "label": "밝은"},
                            {"value": "grand",      "label": "웅장한"},
                            {"value": "calm",       "label": "잔잔한"},
                            {"value": "tense",      "label": "긴장감"},
                            {"value": "emotional",  "label": "감동적"},
                            {"value": "cheerful",   "label": "경쾌한"},
                            {"value": "serious",    "label": "진지한"},
                            {"value": "romantic",   "label": "낭만적"}
                        ]
                    },
                    {
                        "key": "genre",
                        "label": "장르",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "pop",         "label": "팝"},
                            {"value": "classical",   "label": "클래식"},
                            {"value": "electronic",  "label": "전자음악"},
                            {"value": "jazz",        "label": "재즈"},
                            {"value": "orchestra",   "label": "오케스트라"},
                            {"value": "acoustic",    "label": "어쿠스틱"},
                            {"value": "cinematic",   "label": "시네마틱"},
                            {"value": "other",       "label": "기타"}
                        ]
                    }
                ]
            },
            {
                "key": "spec",
                "title": "사양",
                "fields": [
                    {
                        "key": "duration_seconds",
                        "label": "길이 (초)",
                        "type": "number",
                        "required": true,
                        "min": 10,
                        "max": 600,
                        "helper_text": "10초 ~ 600초 (10분)"
                    },
                    {
                        "key": "bpm_min",
                        "label": "BPM 최소값",
                        "type": "number",
                        "required": false,
                        "min": 40,
                        "max": 200
                    },
                    {
                        "key": "bpm_max",
                        "label": "BPM 최대값",
                        "type": "number",
                        "required": false,
                        "min": 40,
                        "max": 200
                    },
                    {
                        "key": "has_vocal",
                        "label": "보컬 포함",
                        "type": "boolean",
                        "required": true,
                        "default": false
                    }
                ]
            },
            {
                "key": "reference",
                "title": "레퍼런스",
                "fields": [
                    {
                        "key": "reference_url",
                        "label": "레퍼런스 URL",
                        "type": "text",
                        "required": false,
                        "placeholder": "https://www.youtube.com/..."
                    },
                    {
                        "key": "additional_notes",
                        "label": "추가 요청 사항",
                        "type": "textarea",
                        "required": false,
                        "placeholder": "구체적인 요구사항을 자유롭게 작성해주세요"
                    }
                ]
            }
        ]
    }'::jsonb,
    '{
        "fields": [
            {"key": "duration_seconds", "label": "재생 시간 (초)",  "type": "integer", "unit": "s"},
            {"key": "bpm",              "label": "BPM",             "type": "integer", "unit": "bpm"},
            {"key": "key",              "label": "Key",             "type": "string"},
            {"key": "sample_rate",      "label": "샘플레이트",       "type": "integer", "unit": "Hz"},
            {"key": "bit_depth",        "label": "비트 뎁스",        "type": "integer", "unit": "bit"},
            {"key": "format",           "label": "파일 포맷",        "type": "string"},
            {"key": "mood_tags",        "label": "분위기 태그",      "type": "array"}
        ]
    }'::jsonb,
    '{"WAV","MP3","FLAC"}',
    2, 4, 1
);


-- AI 음성
INSERT INTO public.content_types (
    type_code, type_name, type_name_en, description,
    is_active, is_coming_soon,
    request_form_schema, metadata_schema,
    output_formats, default_max_revisions,
    estimated_turnaround_days, sort_order
) VALUES (
    'ai-voice',
    'AI 음성',
    'AI Voice',
    'IVR 안내멘트, 광고 보이스오버, 행사 진행 멘트 등 AI 음성 합성',
    true, false,
    '{
        "sections": [
            {
                "key": "basic",
                "title": "기본 정보",
                "fields": [
                    {
                        "key": "purpose",
                        "label": "제작 목적",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "ivr",         "label": "IVR 안내멘트"},
                            {"value": "voiceover",   "label": "광고 보이스오버"},
                            {"value": "event",       "label": "행사 진행 멘트"},
                            {"value": "narration",   "label": "영상 나레이션"},
                            {"value": "elearning",   "label": "이러닝 강의"},
                            {"value": "other",       "label": "기타"}
                        ]
                    }
                ]
            },
            {
                "key": "script",
                "title": "스크립트",
                "fields": [
                    {
                        "key": "script_input_type",
                        "label": "스크립트 입력 방식",
                        "type": "radio",
                        "required": true,
                        "options": [
                            {"value": "text", "label": "직접 입력"},
                            {"value": "file", "label": "파일 첨부"}
                        ],
                        "default": "text"
                    },
                    {
                        "key": "script_text",
                        "label": "스크립트 내용",
                        "type": "textarea",
                        "required": false,
                        "conditional": {"field": "script_input_type", "value": "text"},
                        "placeholder": "읽어드릴 스크립트를 입력해주세요"
                    }
                ]
            },
            {
                "key": "voice",
                "title": "음성 설정",
                "fields": [
                    {
                        "key": "voice_gender",
                        "label": "성별",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "female", "label": "여성"},
                            {"value": "male",   "label": "남성"},
                            {"value": "neutral","label": "중성"}
                        ]
                    },
                    {
                        "key": "voice_age",
                        "label": "나이대",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "teen",   "label": "10대"},
                            {"value": "20s_30s","label": "20-30대"},
                            {"value": "40s_50s","label": "40-50대"},
                            {"value": "60s_up", "label": "60대 이상"}
                        ]
                    },
                    {
                        "key": "tone",
                        "label": "톤",
                        "type": "multi-select",
                        "required": true,
                        "options": [
                            {"value": "warm",        "label": "따뜻한"},
                            {"value": "professional","label": "전문적"},
                            {"value": "friendly",    "label": "친근한"},
                            {"value": "authoritative","label": "권위적"},
                            {"value": "calm",        "label": "차분한"},
                            {"value": "energetic",   "label": "활기찬"}
                        ]
                    },
                    {
                        "key": "language",
                        "label": "언어",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "ko", "label": "한국어"},
                            {"value": "en", "label": "영어"},
                            {"value": "ja", "label": "일본어"},
                            {"value": "zh", "label": "중국어"}
                        ],
                        "default": "ko"
                    },
                    {
                        "key": "speaking_speed",
                        "label": "말하기 속도",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "slow",   "label": "느리게"},
                            {"value": "normal", "label": "보통"},
                            {"value": "fast",   "label": "빠르게"}
                        ],
                        "default": "normal"
                    },
                    {
                        "key": "emotion",
                        "label": "감정",
                        "type": "select",
                        "required": false,
                        "options": [
                            {"value": "neutral",   "label": "중립"},
                            {"value": "positive",  "label": "긍정적"},
                            {"value": "serious",   "label": "진지한"},
                            {"value": "energetic", "label": "활기찬"}
                        ]
                    }
                ]
            },
            {
                "key": "reference",
                "title": "추가 정보",
                "fields": [
                    {
                        "key": "additional_notes",
                        "label": "추가 요청 사항",
                        "type": "textarea",
                        "required": false
                    }
                ]
            }
        ]
    }'::jsonb,
    '{
        "fields": [
            {"key": "duration_seconds","label": "재생 시간 (초)",  "type": "integer", "unit": "s"},
            {"key": "language",        "label": "언어",            "type": "string"},
            {"key": "voice_gender",    "label": "성별",            "type": "string"},
            {"key": "voice_age_range", "label": "나이대",          "type": "string"},
            {"key": "speaking_speed",  "label": "속도",            "type": "string"},
            {"key": "tone",            "label": "톤",              "type": "string"},
            {"key": "format",          "label": "파일 포맷",       "type": "string"},
            {"key": "sample_rate",     "label": "샘플레이트",      "type": "integer", "unit": "Hz"}
        ]
    }'::jsonb,
    '{"WAV","MP3"}',
    2, 2, 2
);


-- AI 스크립트
INSERT INTO public.content_types (
    type_code, type_name, type_name_en, description,
    is_active, is_coming_soon,
    request_form_schema, metadata_schema,
    output_formats, default_max_revisions,
    estimated_turnaround_days, sort_order
) VALUES (
    'ai-script',
    'AI 스크립트',
    'AI Script',
    '영상 나레이션 스크립트, 광고 카피, 방송 원고, 이벤트 대본 등 AI 문서 작성',
    true, false,
    '{
        "sections": [
            {
                "key": "basic",
                "title": "기본 정보",
                "fields": [
                    {
                        "key": "purpose",
                        "label": "제작 목적",
                        "type": "select",
                        "required": true,
                        "options": [
                            {"value": "video_narration", "label": "영상 나레이션"},
                            {"value": "ad_copy",         "label": "광고 카피"},
                            {"value": "broadcast",       "label": "방송 원고"},
                            {"value": "event_script",    "label": "이벤트 대본"},
                            {"value": "press_release",   "label": "보도자료"},
                            {"value": "other",           "label": "기타"}
                        ]
                    },
                    {
                        "key": "target_audience",
                        "label": "대상 청중",
                        "type": "text",
                        "required": true,
                        "placeholder": "예: 30-40대 직장인, B2B 구매담당자"
                    }
                ]
            },
            {
                "key": "spec",
                "title": "분량 설정",
                "fields": [
                    {
                        "key": "length_type",
                        "label": "분량 기준",
                        "type": "radio",
                        "required": true,
                        "options": [
                            {"value": "word_count", "label": "자수 (글자 수)"},
                            {"value": "minutes",    "label": "읽기 시간 (분)"}
                        ],
                        "default": "word_count"
                    },
                    {
                        "key": "length_value",
                        "label": "분량 값",
                        "type": "number",
                        "required": true,
                        "min": 1,
                        "helper_text": "자수 기준: 500~5000자 | 시간 기준: 1~30분"
                    }
                ]
            },
            {
                "key": "style",
                "title": "스타일",
                "fields": [
                    {
                        "key": "tone_manner",
                        "label": "톤 앤 매너",
                        "type": "multi-select",
                        "required": true,
                        "options": [
                            {"value": "formal",       "label": "공식적"},
                            {"value": "friendly",     "label": "친근한"},
                            {"value": "persuasive",   "label": "설득적"},
                            {"value": "informative",  "label": "정보전달형"},
                            {"value": "emotional",    "label": "감성적"},
                            {"value": "professional", "label": "전문적"}
                        ]
                    },
                    {
                        "key": "required_keywords",
                        "label": "반드시 포함할 키워드",
                        "type": "text",
                        "required": false,
                        "placeholder": "키워드를 쉼표로 구분하여 입력"
                    },
                    {
                        "key": "excluded_words",
                        "label": "사용 금지 단어/표현",
                        "type": "text",
                        "required": false
                    }
                ]
            },
            {
                "key": "reference",
                "title": "참고 자료",
                "fields": [
                    {
                        "key": "additional_notes",
                        "label": "추가 요청 사항",
                        "type": "textarea",
                        "required": false,
                        "placeholder": "브랜드 가이드라인, 금지 표현, 특이사항 등"
                    }
                ]
            }
        ]
    }'::jsonb,
    '{
        "fields": [
            {"key": "word_count",  "label": "자수 (글자 수)", "type": "integer"},
            {"key": "page_count",  "label": "페이지 수",      "type": "integer"},
            {"key": "language",    "label": "언어",           "type": "string"},
            {"key": "format",      "label": "파일 포맷",      "type": "string"},
            {"key": "line_count",  "label": "줄 수",          "type": "integer"}
        ]
    }'::jsonb,
    '{"PDF","DOCX","TXT"}',
    3, 2, 3
);

-- Phase 2 예고 콘텐츠 유형 (coming_soon)
INSERT INTO public.content_types (
    type_code, type_name, type_name_en, description,
    is_active, is_coming_soon,
    request_form_schema, metadata_schema,
    output_formats, default_max_revisions,
    estimated_turnaround_days, sort_order
) VALUES
(
    'ai-video',
    'AI 영상',
    'AI Video',
    'AI 기반 영상 제작 서비스 (출시 예정)',
    false, true,
    '{}'::jsonb,
    '{
        "fields": [
            {"key": "duration_seconds","label": "재생 시간 (초)", "type": "integer", "unit": "s"},
            {"key": "resolution",      "label": "해상도",         "type": "string"},
            {"key": "frame_rate",      "label": "프레임레이트",   "type": "integer", "unit": "fps"},
            {"key": "aspect_ratio",    "label": "화면 비율",      "type": "string"},
            {"key": "format",          "label": "파일 포맷",      "type": "string"},
            {"key": "codec",           "label": "코덱",           "type": "string"}
        ]
    }'::jsonb,
    '{"MP4"}',
    2, 7, 4
),
(
    'ai-image',
    'AI 이미지',
    'AI Image',
    'AI 기반 이미지 제작 서비스 (출시 예정)',
    false, true,
    '{}'::jsonb,
    '{
        "fields": [
            {"key": "width_px",          "label": "가로 (px)",   "type": "integer"},
            {"key": "height_px",         "label": "세로 (px)",   "type": "integer"},
            {"key": "dpi",               "label": "DPI",         "type": "integer"},
            {"key": "color_mode",        "label": "색상 모드",   "type": "string"},
            {"key": "has_transparency",  "label": "투명 배경",   "type": "boolean"},
            {"key": "format",            "label": "파일 포맷",   "type": "string"}
        ]
    }'::jsonb,
    '{"PNG","JPG","WEBP"}',
    2, 3, 5
);


-- ─── 7-3. prompt_templates (기본 프롬프트 템플릿) ──────────────
-- 참고: staff_users가 아직 없으므로 created_by는 NULL로 삽입
--       실제 운영 시 관리자 계정 생성 후 업데이트 권장

INSERT INTO public.prompt_templates (
    content_type_id, name, description, prompt_body, variables, is_active, version
) VALUES
(
    'ai-music',
    'AI 음악 기본 프롬프트',
    '고객 요청 브리프를 기반으로 AI 음악을 생성하는 기본 프롬프트',
    '당신은 전문 AI 음악 제작자입니다.
아래 고객 요청서를 바탕으로 최적의 AI 음악을 제작하세요.

[제작 목적] {{purpose}}
[분위기] {{mood}}
[장르] {{genre}}
[길이] {{duration_seconds}}초
[보컬 포함] {{has_vocal}}
[BPM 범위] {{bpm_min}} ~ {{bpm_max}} BPM (지정 없으면 장르에 맞게 설정)
[레퍼런스] {{reference_url}}
[추가 요청사항] {{additional_notes}}

제작 기준:
1. 고객의 제작 목적에 최적화된 구성을 선택하세요
2. 지정된 분위기 키워드를 충실히 반영하세요
3. 명시된 길이에 맞게 인트로-본론-아웃트로 구조를 설계하세요
4. 음질은 최소 WAV 44.1kHz 24bit 기준으로 제작하세요',
    '[
        {"key": "purpose",          "label": "제작 목적"},
        {"key": "mood",             "label": "분위기"},
        {"key": "genre",            "label": "장르"},
        {"key": "duration_seconds", "label": "길이 (초)"},
        {"key": "has_vocal",        "label": "보컬 포함 여부"},
        {"key": "bpm_min",          "label": "BPM 최소"},
        {"key": "bpm_max",          "label": "BPM 최대"},
        {"key": "reference_url",    "label": "레퍼런스 URL"},
        {"key": "additional_notes", "label": "추가 요청사항"}
    ]'::jsonb,
    true, 1
),
(
    'ai-voice',
    'AI 음성 기본 프롬프트',
    '고객 요청 스크립트를 기반으로 AI 음성을 합성하는 기본 프롬프트',
    '당신은 전문 AI 음성 합성 전문가입니다.
아래 요구사항을 바탕으로 고품질 AI 음성을 제작하세요.

[스크립트] {{script_text}}
[제작 목적] {{purpose}}
[성별] {{voice_gender}}
[나이대] {{voice_age}}
[톤] {{tone}}
[언어] {{language}}
[말하기 속도] {{speaking_speed}}
[감정] {{emotion}}
[추가 요청사항] {{additional_notes}}

제작 기준:
1. 스크립트의 문맥에 맞는 자연스러운 억양을 적용하세요
2. 지정된 톤과 감정을 일관성 있게 유지하세요
3. 발음을 명확하게 하고 불필요한 잡음을 제거하세요
4. 음질은 최소 WAV 44.1kHz 기준으로 제작하세요',
    '[
        {"key": "script_text",      "label": "스크립트"},
        {"key": "purpose",          "label": "제작 목적"},
        {"key": "voice_gender",     "label": "성별"},
        {"key": "voice_age",        "label": "나이대"},
        {"key": "tone",             "label": "톤"},
        {"key": "language",         "label": "언어"},
        {"key": "speaking_speed",   "label": "말하기 속도"},
        {"key": "emotion",          "label": "감정"},
        {"key": "additional_notes", "label": "추가 요청사항"}
    ]'::jsonb,
    true, 1
),
(
    'ai-script',
    'AI 스크립트 기본 프롬프트',
    '고객 요청 브리프를 기반으로 AI 스크립트를 작성하는 기본 프롬프트',
    '당신은 전문 AI 카피라이터 및 스크립트 작가입니다.
아래 요구사항을 바탕으로 완성도 높은 스크립트를 작성하세요.

[제작 목적] {{purpose}}
[대상 청중] {{target_audience}}
[분량 기준] {{length_type}}: {{length_value}}
[톤 앤 매너] {{tone_manner}}
[반드시 포함할 키워드] {{required_keywords}}
[사용 금지 단어] {{excluded_words}}
[추가 요청사항] {{additional_notes}}

작성 기준:
1. 대상 청중의 관심사와 언어 수준에 맞게 작성하세요
2. 지정된 톤 앤 매너를 처음부터 끝까지 일관성 있게 유지하세요
3. 필수 키워드를 자연스럽게 포함하세요
4. 사용 금지 단어/표현은 절대 사용하지 마세요
5. 서론-본론-결론 구조를 명확히 하세요',
    '[
        {"key": "purpose",           "label": "제작 목적"},
        {"key": "target_audience",   "label": "대상 청중"},
        {"key": "length_type",       "label": "분량 기준"},
        {"key": "length_value",      "label": "분량 값"},
        {"key": "tone_manner",       "label": "톤 앤 매너"},
        {"key": "required_keywords", "label": "필수 키워드"},
        {"key": "excluded_words",    "label": "금지 단어"},
        {"key": "additional_notes",  "label": "추가 요청사항"}
    ]'::jsonb,
    true, 1
);


-- ─── 7-4. settings (플랫폼 기본 설정값) ──────────────────────
INSERT INTO public.settings (key, value, description, is_public) VALUES
('platform_name',
    '"BAIKAL AI Content Studio"',
    '플랫폼 표시 이름',
    true),

('platform_name_short',
    '"BAIKAL"',
    '플랫폼 짧은 이름',
    true),

('support_email',
    '"support@baikal.ai"',
    '고객 지원 이메일',
    true),

('max_upload_size_mb',
    '500',
    '단일 파일 최대 업로드 크기 (MB)',
    false),

('download_signed_url_expiry_hours',
    '24',
    '납품 파일 Signed URL 만료 시간 (시간 단위)',
    false),

('preview_signed_url_expiry_hours',
    '4',
    '미리보기 파일 Signed URL 만료 시간 (시간 단위)',
    false),

('auto_complete_after_days',
    '7',
    'DELIVERED 후 N일 경과 시 COMPLETED 자동 전환 (R-03)',
    false),

('default_file_retention_days',
    '365',
    '납품 파일 기본 보관 기간 (일)',
    false),

('draft_autosave_interval_seconds',
    '30',
    '요청서 DRAFT 자동 저장 인터벌 (초)',
    true),

('sla_due_soon_days',
    '2',
    '납품 예정일 D-N일 이내를 DUE_SOON으로 판단하는 기준',
    false),

('max_revision_attachments_per_request',
    '10',
    '수정 요청 1건당 최대 첨부 파일 수',
    false),

('allowed_output_formats',
    '{"WAV": true, "MP3": true, "FLAC": true, "MP4": true, "PNG": true, "JPG": true, "PDF": true, "DOCX": true, "TXT": true}',
    '납품 허용 파일 포맷 목록',
    false),

('feature_flags',
    '{"csat_enabled": false, "support_tickets_enabled": false, "bulk_download_enabled": false}',
    'Phase별 기능 플래그 (false: Phase 2+)',
    false);



-- ================================================================
-- SECTION 8 : RLS 설계 방향
-- ================================================================
--
-- [원칙]
--   1. 모든 테이블에 RLS 활성화 (ALTER TABLE ... ENABLE ROW LEVEL SECURITY)
--   2. Staff / Org User 의 접근 경로를 완전히 분리
--   3. is_internal = true 댓글은 Org User가 절대 읽을 수 없음
--   4. 고객은 자신의 organization_id 데이터만 접근
--   5. Operator는 배정된 프로젝트만 접근 (app 레벨 보완)
--
-- [Supabase JWT Claim 활용]
--   auth.jwt() ->> 'user_type'    : 'staff' | 'org_user'
--   auth.jwt() ->> 'staff_role'   : 'super_admin' | 'admin' | 'manager' | 'operator'
--   auth.jwt() ->> 'org_role'     : 'org_owner' | 'org_admin' | 'org_member' | 'viewer'
--   auth.jwt() ->> 'organization_id' : UUID (org user만)
--
--   → 사용자 로그인 시 Supabase Auth Hook (또는 Edge Function)을
--     통해 JWT에 custom claims 삽입 필요
--
-- [테이블별 RLS 방향]
--
-- settings
--   SELECT: 모두 허용 (is_public=true 행만) | Staff는 전체 조회
--   INSERT/UPDATE: Super Admin만
--
-- staff_users
--   SELECT: 인증된 Staff 전체 | Org User는 name/avatar만 (id 기반 JOIN용)
--   INSERT/UPDATE/DELETE: Admin 이상
--
-- organizations
--   SELECT: Staff 전체 | Org User는 자기 org만
--   INSERT: Admin 이상
--   UPDATE: Admin 이상 또는 Org Owner (자기 org 한정 일부 필드)
--
-- organization_users
--   SELECT: Staff 전체 | Org User는 자기 org 멤버만
--   INSERT: Admin 이상 (초대) | Org Owner/Admin (자기 org 멤버 초대)
--   UPDATE: Admin 이상 | Org Owner (자기 org 역할 변경)
--
-- plans
--   SELECT: 모두 허용 (is_public=true만) | Staff 전체
--   INSERT/UPDATE: Super Admin만
--
-- org_subscriptions
--   SELECT: Staff 전체 | Org Owner는 자기 org 구독만
--   INSERT/UPDATE: Super Admin + Admin만
--
-- usage_limits / usage_records
--   SELECT: Staff 전체 | Org User는 자기 org 집계만
--   INSERT: 시스템(서비스 역할)만
--
-- projects
--   SELECT: Staff 전체 | Org User는 organization_id 일치 행만
--   INSERT: Org Member 이상 (organization_id 강제 주입)
--   UPDATE: Manager 이상 | Org User는 제한적 (status는 app 레벨)
--
-- content_types
--   SELECT: 모두 허용 (is_active=true인 것)
--   INSERT/UPDATE: Admin 이상
--
-- content_requests
--   SELECT: Staff 전체 | Org User는 자기 org 프로젝트만
--   INSERT: Org Member 이상
--   UPDATE: Org User는 DRAFT 상태 자기 요청만
--
-- content_outputs / content_versions
--   SELECT: Staff 전체 | Org User는 자기 org + is_published=true만
--   INSERT/UPDATE: Operator 이상
--
-- files
--   SELECT: Staff 전체 | Org User는 자기 org + is_published=true만
--   INSERT: Staff (output) | Org User (reference, avatar)
--   [중요] is_published=false인 output 파일은 Org User 접근 차단
--
-- revision_requests
--   SELECT: Staff 전체 | Org User는 자기 org만
--   INSERT: Org Admin 이상 (자기 org 프로젝트, 횟수 체크는 app)
--
-- revision_attachments / files (revision)
--   SELECT: revision_request와 동일 조건
--   INSERT: revision_request 작성자와 동일
--
-- comments
--   SELECT: Staff 전체 | Org User는 자기 org + is_internal=false만
--   [중요] is_internal=true 행은 Org User RLS로 완전 차단
--   INSERT: 권한별 차등
--
-- activity_logs
--   SELECT: Super Admin 전체 | Admin은 자기 관할 org | Org User는 자기 org 프로젝트만
--   INSERT: 시스템(서비스 역할)만
--
-- notifications
--   SELECT: recipient_id = auth.uid() 행만
--   UPDATE (is_read): recipient 본인만
--
-- prompt_templates
--   SELECT: Staff만 (Org User 완전 차단)
--   INSERT/UPDATE: Admin 이상
--
-- [RLS 구현 순서]
--   Step 1: ALTER TABLE ... ENABLE ROW LEVEL SECURITY
--   Step 2: Supabase Auth Hook에서 JWT custom claims 삽입
--   Step 3: 테이블별 POLICY 생성 (개발 착수 시 별도 rls.sql 작성)



-- ================================================================
-- SECTION 9 : Storage Bucket 설계
-- ================================================================
--
-- [Bucket 구조 — 4개]
--
-- ┌─────────────────────────────────────────────────────────────┐
-- │ Bucket 1: project-files (비공개)                            │
-- │   용도: 고객 레퍼런스 파일, 수정 요청 첨부파일               │
-- │   경로: {org_id}/{project_id}/{request_id}/{filename}       │
-- │   접근: RLS 기반 Signed URL만 허용 (공개 URL 없음)          │
-- │   만료: 기본 365일 (settings.default_file_retention_days)   │
-- │   허용 MIME: 이미지, 오디오, 문서, 압축파일                  │
-- │   최대 크기: 100MB                                           │
-- ├─────────────────────────────────────────────────────────────┤
-- │ Bucket 2: deliverables (비공개)                             │
-- │   용도: 납품 완료 파일 (content_versions 결과물)             │
-- │   경로: {org_id}/{project_id}/{version_id}/{filename}       │
-- │   접근: Signed URL (만료 24시간) | 미리보기 4시간            │
-- │   만료: 영구 보관 (ARCHIVED 상태)                           │
-- │   허용 MIME: 모든 지원 출력 포맷 (WAV/MP3/FLAC/MP4/PDF/...) │
-- │   최대 크기: 500MB (settings.max_upload_size_mb)            │
-- ├─────────────────────────────────────────────────────────────┤
-- │ Bucket 3: assets (공개)                                     │
-- │   용도: 조직 로고, 사용자 프로필 이미지, UI 정적 자산        │
-- │   경로: avatars/{user_id}/{filename}                        │
-- │         logos/{org_id}/{filename}                           │
-- │   접근: 공개 URL 허용 (public bucket)                       │
-- │   최대 크기: 5MB                                            │
-- │   허용 MIME: image/*                                        │
-- ├─────────────────────────────────────────────────────────────┤
-- │ Bucket 4: templates (비공개 — 운영팀 전용)                  │
-- │   용도: 프롬프트 참고 자료, 운영 매뉴얼, 내부 가이드         │
-- │   경로: {type_code}/{filename}                              │
-- │   접근: Staff 전용 Signed URL                               │
-- │   최대 크기: 50MB                                           │
-- └─────────────────────────────────────────────────────────────┘
--
-- [Signed URL 정책]
--   납품 파일 다운로드 : 24시간 만료 (settings.download_signed_url_expiry_hours)
--   결과물 미리보기    : 4시간 만료  (settings.preview_signed_url_expiry_hours)
--   레퍼런스 파일      : 1시간 만료 (운영팀 내부 확인용)
--
-- [Phase 2 배치 작업 예약]
--   files.expires_at IS NOT NULL AND expires_at < now()
--   → Supabase Cron (pg_cron) + Edge Function으로 Storage에서 실제 삭제
--   → is_deleted = true, deleted_at = now() 처리 후 Storage.remove() 호출



-- ================================================================
-- SECTION 10 : SQL 실행 순서
-- ================================================================
--
-- Supabase SQL Editor에서 아래 순서로 실행하라.
-- (이 파일 하나를 순서대로 실행하면 됨)
--
-- [실행 순서 가이드]
--
-- Step 1 : 함수 생성
--   - fn_update_updated_at()
--
-- Step 2 : 독립 테이블 생성 (외부 참조 없음)
--   - settings
--   - staff_users       (auth.users 참조)
--   - plans
--   - content_types
--
-- Step 3 : 조직 기반 테이블
--   - organizations     (staff_users 참조)
--   - org_subscriptions (organizations, plans 참조)
--   - usage_limits      (organizations, org_subscriptions 참조)
--   - organization_users(organizations, auth.users 참조)
--
-- Step 4 : 프로젝트 계층 (순환 FK 주의)
--   - projects          (organizations, organization_users, content_types 참조)
--                        ← final_version_id FK는 Step 5 이후 추가
--   - content_requests  (projects, content_types, organization_users 참조)
--   - content_outputs   (content_requests, staff_users 참조)
--   - content_versions  (content_outputs, projects, staff_users 참조)
--   - [ALTER TABLE] projects.final_version_id → content_versions.id 추가
--
-- Step 5 : 파일 및 사용량
--   - files             (organizations, content_versions, content_requests 참조)
--   - usage_records     (organizations, plans, projects 참조)
--   - [ALTER TABLE] usage_records.related_file_id → files.id 추가
--
-- Step 6 : 수정 및 커뮤니케이션
--   - revision_requests  (projects, content_versions, organization_users 참조)
--   - revision_attachments(revision_requests, files 참조)
--   - comments           (projects 참조 — author_id 폴리모픽)
--   - activity_logs      (organizations, projects 참조 — actor_id 폴리모픽)
--   - notifications      (projects 참조 — recipient_id 폴리모픽)
--
-- Step 7 : 운영/AI 지원
--   - prompt_templates   (content_types, staff_users 참조)
--
-- Step 8 : CHECK 제약조건 (SECTION 4)
--
-- Step 9 : 인덱스 생성 (SECTION 5)
--
-- Step 10 : 트리거 생성 (SECTION 6)
--
-- Step 11 : Seed 데이터 (SECTION 7)
--   순서: plans → content_types → prompt_templates → settings
--
-- Step 12 : RLS 활성화 (별도 rls.sql에서 처리)
--   ALTER TABLE public.{테이블명} ENABLE ROW LEVEL SECURITY;
--
-- [주의사항]
--   - Supabase auth.users 테이블은 자동 생성됨 (건드리지 않음)
--   - staff_users / organization_users 생성은 Auth 가입 후 앱에서 수행
--   - Storage Bucket은 Supabase Dashboard에서 수동 생성
--     (또는 Supabase CLI storage bucket create)
--   - 이 파일 전체를 한 번에 실행해도 FK 순서 문제 없음
--     (ALTER TABLE 방식으로 순환 참조 처리됨)

-- ================================================================
-- END OF PHASE 1 SCHEMA
-- ================================================================
