# BAIKAL AI Content Studio — 플랫폼 설계 문서

> 버전 1.0 | 작성일: 2026-06-28
> 이 문서는 개발 착수 전 설계 단계의 공식 산출물이다.
> 코드, SQL, 컴포넌트 코드는 이 문서에 포함하지 않는다.

---

## 목차

1. [서비스 전체 구조](#1-서비스-전체-구조)
2. [Information Architecture (IA)](#2-information-architecture)
3. [사용자 권한 설계](#3-사용자-권한-설계)
4. [업무 프로세스 Workflow](#4-업무-프로세스-workflow)
5. [프로젝트 상태 정의](#5-프로젝트-상태-정의)
6. [콘텐츠 유형 정의](#6-콘텐츠-유형-정의)
7. [Supabase 데이터베이스 설계](#7-supabase-데이터베이스-설계)
8. [폴더 구조 설계](#8-폴더-구조-설계)
9. [화면 목록](#9-화면-목록)
10. [화면별 컴포넌트](#10-화면별-컴포넌트)
11. [MVP 범위 정의](#11-mvp-범위-정의)
12. [왜 운영형 SaaS 플랫폼인가](#12-왜-운영형-saas-플랫폼인가)

---

## 1. 서비스 전체 구조

### 1-1. 서비스 목적

BAIKAL AI Content Studio는 **기업·공공기관·연구소·복지기관**이

자신들이 필요한 AI 콘텐츠를

> 요청 → 제작 → 검토 → 수정 → 승인 → 납품 → 보관

의 전 주기로 관리할 수 있는 **운영형 B2B AI 콘텐츠 납품 플랫폼**이다.

소비자가 직접 AI 도구를 다루는 셀프서비스 플랫폼이 아니다.
고객은 **무엇을** 원하는지만 명확히 전달하고, 플랫폼이 그 요청을 받아 운영팀 + AI 도구가 결합하여 완성된 결과물을 납품한다.

---

### 1-2. 핵심 기능

| 구분 | 설명 |
|------|------|
| 콘텐츠 요청 | 고객이 콘텐츠 유형, 목적, 분위기, 레퍼런스 등을 구조화된 폼으로 요청 |
| 프로젝트 관리 | 요청 건별 프로젝트 생성 → 상태 추적 → 담당자 배정 |
| AI 제작 | 담당 운영자가 내부 AI 도구로 콘텐츠 생성 |
| 검토 & 수정 | 고객이 결과물을 확인하고 수정 피드백 작성, 버전 관리 |
| 승인 & 납품 | 고객 최종 승인 → 완료 파일 다운로드 or 보관 |
| 아카이브 | 납품된 콘텐츠의 영구 보관, 메타데이터 검색 |
| 멤버 & 조직 관리 | 클라이언트 조직별 멤버 초대 및 권한 관리 |
| 대시보드 & 리포트 | 진행 현황, 납품 이력, 사용량 통계 |

---

### 1-3. 차별성

| 일반 AI 도구 서비스 | BAIKAL AI Content Studio |
|---------------------|--------------------------|
| 개인 셀프서비스 | 조직 단위 B2B 운영 |
| 단발성 생성 | 전 주기 프로젝트 관리 |
| 결과물 보관 없음 | 납품 이력 + 아카이브 |
| 수정 프로세스 없음 | 구조화된 피드백 & 버전 관리 |
| 단일 콘텐츠 유형 | 멀티 콘텐츠 유형 통합 운영 |
| SLA 없음 | 조직별 계약 기반 SLA 관리 가능 |

---

### 1-4. 확장 전략

```
Phase 1 (MVP)     : AI 음악 / AI 음성 / AI 스크립트
Phase 2           : AI 영상 / AI 이미지
Phase 3           : AI PPT / AI 제안서 / AI SNS 콘텐츠
Phase 4           : AI 챗봇 콘텐츠 / 멀티모달 번들 요청
확장 방향         : 콘텐츠 유형은 플러그인형으로 등록 가능하게 설계
                    각 유형은 고유한 요청 폼 스키마를 가짐
```

---

## 2. Information Architecture

### 2-1. Public (비로그인)

```
/ (랜딩 페이지)
├── /about          서비스 소개
├── /services       제공 콘텐츠 유형 소개
├── /pricing        요금제 안내
├── /contact        문의 / 데모 신청
├── /login          로그인
└── /signup         회원가입 (초대 기반 또는 신청 기반)
```

---

### 2-2. Client (로그인 후 고객 영역)

```
/dashboard                     메인 대시보드
├── /projects                  프로젝트 목록
│   ├── /projects/new          새 콘텐츠 요청
│   └── /projects/:id          프로젝트 상세
│       ├── overview           요청 내용 + 현재 상태
│       ├── versions           버전 목록 + 파일 미리보기
│       ├── revisions          수정 요청 히스토리
│       ├── comments           커뮤니케이션 스레드
│       └── downloads          납품 파일 다운로드
├── /archive                   납품 완료 아카이브
│   └── /archive/:id           아카이브 상세
├── /team                      조직 멤버 관리
├── /settings                  계정 / 알림 설정
└── /support                   문의 / 티켓
```

---

### 2-3. Admin / Manager (운영자 영역)

```
/admin
├── /admin/dashboard           전체 현황 대시보드
├── /admin/projects            전체 프로젝트 목록
│   └── /admin/projects/:id    프로젝트 운영 상세
│       ├── assign             담당자 배정
│       ├── generate           AI 생성 작업 관리
│       ├── upload             결과물 업로드
│       ├── review             내부 검토
│       └── deliver            납품 처리
├── /admin/clients             고객 / 조직 목록
│   └── /admin/clients/:id     고객 상세
├── /admin/archive             전체 아카이브
├── /admin/content-types       콘텐츠 유형 관리
├── /admin/members             운영팀 계정 관리
├── /admin/reports             통계 / 리포트
└── /admin/settings            플랫폼 전역 설정
```

---

## 3. 사용자 권한 설계

### 3-1. 권한 계층

```
Super Admin
    └── Administrator
            ├── Manager
            └── Client
                    └── Guest
```

---

### 3-2. 권한별 상세

#### Guest (비인증 방문자)
- 랜딩 페이지, 소개, 요금제 조회
- 문의/데모 신청 폼 제출
- 로그인 / 회원가입 접근

#### Client (클라이언트 조직 구성원)
- 소속 조직의 콘텐츠 요청 생성
- 소속 조직의 프로젝트 목록 조회
- 프로젝트 상세 조회 (자신의 조직 것만)
- 수정 요청 작성
- 결과물 미리보기 및 다운로드
- 최종 승인 처리
- 아카이브 조회
- 팀 멤버 초대 (조직 Owner만 가능)
- 계정 설정 변경

#### Manager (운영팀 담당자)
- Client 권한 전체 포함
- 전체 프로젝트 목록 조회
- 프로젝트 담당자 배정 수신
- AI 생성 작업 실행 및 결과물 업로드
- 버전 등록 및 관리
- 내부 검토 상태 변경
- 납품 처리
- 고객 커뮤니케이션 스레드 참여

#### Administrator (플랫폼 운영 관리자)
- Manager 권한 전체 포함
- 고객 조직 생성 / 수정 / 비활성화
- 운영팀 계정 생성 및 권한 부여
- 프로젝트 강제 상태 변경
- 콘텐츠 유형 관리
- 전체 통계 리포트 조회

#### Super Admin (시스템 최고 관리자)
- Administrator 권한 전체 포함
- 플랫폼 전역 설정 변경
- Administrator 계정 생성 / 해제
- 시스템 감사 로그 조회
- 데이터 정책 설정 (보관 기간, 파일 크기 한도 등)

---

### 3-3. 권한 매트릭스 요약

| 기능 | Guest | Client | Manager | Admin | Super Admin |
|------|:-----:|:------:|:-------:|:-----:|:-----------:|
| 랜딩 조회 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 프로젝트 요청 | - | ✓ | ✓ | ✓ | ✓ |
| 프로젝트 조회 (자기 조직) | - | ✓ | ✓ | ✓ | ✓ |
| 전체 프로젝트 조회 | - | - | ✓ | ✓ | ✓ |
| 담당자 배정 | - | - | ✓ | ✓ | ✓ |
| 결과물 업로드 | - | - | ✓ | ✓ | ✓ |
| 납품 처리 | - | - | ✓ | ✓ | ✓ |
| 최종 승인 | - | ✓ | - | ✓ | ✓ |
| 고객 조직 관리 | - | - | - | ✓ | ✓ |
| 운영팀 계정 관리 | - | - | - | ✓ | ✓ |
| 플랫폼 전역 설정 | - | - | - | - | ✓ |

---

## 4. 업무 프로세스 Workflow

### 4-1. 전체 흐름

```
[고객]                          [운영팀]                        [시스템]
  │                                │                               │
  ▼                                │                               │
콘텐츠 요청 작성                    │                               │
(유형 선택, 브리프 입력,            │                               │
 레퍼런스 첨부)                     │                               │
  │                                │                               │
  ▼                                │                               │
요청 제출                          │                   ──────────▶ 프로젝트 생성
  │                                │                               상태: REQUESTED
  │                                ▼                               │
  │                          요청 접수 확인                        │
  │                          (담당자 배정)                         │
  │                                │                   ──────────▶ 상태: IN_REVIEW
  │                                ▼                               │
  │                          기획 / 브리프 분석                    │
  │                          (필요시 고객에게                       │
  │                           추가 질의)                           │
  │ ◀──────────── 추가 정보 요청 ──┤                               │
  │ ──────────── 정보 제공 ───────▶│                               │
  │                                ▼                               │
  │                          AI 생성 실행                          │
  │                          (내부 AI 도구)           ────────────▶ 상태: IN_PROGRESS
  │                                │                               │
  │                                ▼                               │
  │                          내부 품질 검토                        │
  │                          (매니저 검토)                         │
  │                                │                               │
  │                          (품질 미달)                           │
  │                                │──── 재생성 ──────────────────┘
  │                                │                               
  │                          (품질 통과)                           
  │                                ▼                               
  │                          결과물 업로드            ────────────▶ 상태: REVIEW
  │                          (버전 v1 등록)                        │
  ▼                                │                               │
결과물 미리보기                     │                               │
  │                                │                               │
  ├── 승인 ──────────────────────▶│                   ──────────▶ 상태: APPROVED
  │                                │                               │
  │                                ▼                               │
  │                          납품 처리                             │
  │                          (파일 최종 패키징)      ────────────▶ 상태: DELIVERED
  ▼                                │                               │
다운로드 / 수령                     │                               │
  │                                │                               │
  │                                │                   ──────────▶ 아카이브 등록
  │                                │                               상태: ARCHIVED
  │                                │                               │
  └── 수정 요청 ─────────────────▶│                               │
                                   ▼                   ──────────▶ 상태: REVISION
                             수정 내용 확인                        │
                             재생성 / 수정                         │
                                   │                               │
                             결과물 업로드            ────────────▶ 버전 v2 등록
                             (버전 vN 등록)                        상태: REVIEW
                                   │
                             (위 검토 루프 반복)
```

---

### 4-2. 상태 전이 규칙

```
REQUESTED
  └─▶ IN_REVIEW     (운영팀 접수 확인 시)
        └─▶ IN_PROGRESS  (AI 생성 착수 시)
              └─▶ REVIEW       (결과물 업로드 완료 시)
                    ├─▶ REVISION    (고객 수정 요청 시)
                    │     └─▶ IN_PROGRESS  (재작업 착수)
                    └─▶ APPROVED    (고객 최종 승인 시)
                          └─▶ DELIVERED   (납품 처리 완료 시)
                                └─▶ ARCHIVED   (아카이브 처리 시)

* CANCELLED는 모든 상태에서 Admin이 강제 처리 가능
* ON_HOLD는 IN_REVIEW / IN_PROGRESS에서 운영팀이 설정 가능
```

---

## 5. 프로젝트 상태 정의

| 상태 코드 | 상태명 (KR) | 배지 색상 | 설명 |
|-----------|------------|-----------|------|
| `REQUESTED` | 요청됨 | 회색 (Gray) | 고객이 콘텐츠를 요청하고 제출 완료한 상태 |
| `IN_REVIEW` | 검토 중 | 파란색 (Blue) | 운영팀이 요청서를 검토하고 담당자를 배정한 상태 |
| `IN_PROGRESS` | 제작 중 | 주황색 (Amber) | AI 생성 또는 편집 작업이 진행 중인 상태 |
| `ON_HOLD` | 보류 중 | 노란색 (Yellow) | 추가 정보 대기 또는 운영 사정으로 일시 중단 |
| `REVIEW` | 검토 요청 | 보라색 (Purple) | 결과물이 업로드되어 고객 확인을 대기 중인 상태 |
| `REVISION` | 수정 중 | 주황색 (Orange) | 고객의 수정 요청이 접수되어 재작업 중인 상태 |
| `APPROVED` | 승인됨 | 초록색 (Green) | 고객이 최종 결과물을 승인한 상태 |
| `DELIVERED` | 납품 완료 | 초록색 (Teal) | 최종 파일이 납품 처리된 상태 |
| `ARCHIVED` | 보관됨 | 슬레이트 (Slate) | 납품 완료 후 아카이브에 보관된 상태 |
| `CANCELLED` | 취소됨 | 빨간색 (Red) | 고객 또는 운영팀에 의해 취소된 상태 |

---

### 5-1. 배지 색상 시스템

```
Gray    : REQUESTED    — 아직 처리 시작 전
Blue    : IN_REVIEW    — 운영팀 활동 시작
Amber   : IN_PROGRESS  — 제작 진행 중
Yellow  : ON_HOLD      — 주의 필요 / 대기
Purple  : REVIEW       — 고객 액션 필요
Orange  : REVISION     — 재작업 중
Green   : APPROVED     — 고객 확인 완료
Teal    : DELIVERED    — 납품 완료
Slate   : ARCHIVED     — 종결 / 보관
Red     : CANCELLED    — 취소
```

---

## 6. 콘텐츠 유형 정의

### 6-1. 콘텐츠 유형 공통 구조

모든 콘텐츠 유형은 다음 공통 구조를 공유한다.

```
ContentType {
  id          : 고유 식별자 (slug)
  name        : 표시 이름
  description : 설명
  icon        : 아이콘
  status      : ACTIVE / COMING_SOON / DISABLED
  request_schema : 요청 폼 필드 스키마 (JSON)
  output_formats : 지원 출력 포맷 목록
  max_revisions  : 기본 수정 허용 횟수
  avg_turnaround : 평균 납품 소요일
}
```

---

### 6-2. MVP 구현 대상 (Phase 1)

#### AI 음악 (ai-music)

| 항목 | 내용 |
|------|------|
| 목적 | 기업 홍보, 행사 BGM, 광고 음악 등 |
| 요청 폼 주요 필드 | 용도, 분위기 (키워드), 장르, BPM 범위, 길이(초), 보컬 유무, 레퍼런스 URL |
| 출력 포맷 | WAV, MP3, FLAC |
| 평균 납품 | 3-5 영업일 |
| 수정 허용 | 기본 2회 |

#### AI 음성 (ai-voice)

| 항목 | 내용 |
|------|------|
| 목적 | IVR 안내멘트, 행사 진행 멘트, 광고 보이스오버 등 |
| 요청 폼 주요 필드 | 용도, 스크립트 직접 입력 or 파일 첨부, 성별, 나이대, 톤 (따뜻한/전문적/친근한), 언어, 속도, 감정 |
| 출력 포맷 | WAV, MP3 |
| 평균 납품 | 2-3 영업일 |
| 수정 허용 | 기본 2회 |

#### AI 스크립트 (ai-script)

| 항목 | 내용 |
|------|------|
| 목적 | 영상 나레이션 스크립트, 광고 카피, 방송 원고, 이벤트 진행 대본 등 |
| 요청 폼 주요 필드 | 용도, 목적, 대상 청중, 분량 (자수 or 분), 톤 앤 매너, 키워드 포함 요소, 참고 자료 첨부 |
| 출력 포맷 | PDF, DOCX, TXT |
| 평균 납품 | 1-2 영업일 |
| 수정 허용 | 기본 3회 |

---

### 6-3. 향후 확장 콘텐츠 유형 (Phase 2-4)

| 유형 ID | 이름 | Phase | 출력 포맷 (예상) |
|---------|------|-------|----------------|
| `ai-video` | AI 영상 | Phase 2 | MP4 |
| `ai-image` | AI 이미지 | Phase 2 | PNG, JPG, SVG |
| `ai-ppt` | AI PPT | Phase 3 | PPTX, PDF |
| `ai-proposal` | AI 제안서 | Phase 3 | DOCX, PDF |
| `ai-sns` | AI SNS 콘텐츠 | Phase 3 | PNG, MP4, DOCX |
| `ai-chatbot` | AI 챗봇 콘텐츠 | Phase 4 | JSON, CSV, XLSX |

---

## 7. Supabase 데이터베이스 설계

> SQL은 이 단계에서 작성하지 않는다.
> ERD 기준으로 테이블과 관계만 정의한다.

---

### 7-1. ERD 관계도

```
organizations ──< organization_members >── profiles
     │
     └──< projects
               │
               ├──< project_versions
               │         └──< version_files
               │
               ├──< revision_requests
               │
               ├──< project_comments
               │
               └──< project_status_logs
               
projects >── content_types

profiles ──< project_assignments (projects)

organizations ──< archive_items

audit_logs
notifications
```

---

### 7-2. 테이블 상세 정의

#### `profiles` (사용자 프로필)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | Supabase auth.users.id 참조 |
| email | TEXT | 이메일 (unique) |
| full_name | TEXT | 이름 |
| avatar_url | TEXT | 프로필 이미지 URL |
| role | ENUM | guest / client / manager / admin / super_admin |
| is_active | BOOLEAN | 계정 활성 여부 |
| created_at | TIMESTAMPTZ | 생성일 |
| updated_at | TIMESTAMPTZ | 수정일 |

FK: `id` → `auth.users.id`

---

#### `organizations` (고객 조직)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | 조직 고유 ID |
| name | TEXT | 조직명 |
| slug | TEXT | URL용 식별자 (unique) |
| business_type | TEXT | 기업 / 공공기관 / 연구소 / 복지기관 등 |
| logo_url | TEXT | 조직 로고 |
| plan | ENUM | free / starter / professional / enterprise |
| is_active | BOOLEAN | 활성 여부 |
| created_at | TIMESTAMPTZ | 생성일 |

---

#### `organization_members` (조직 멤버)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| profile_id | UUID (FK) | → profiles.id |
| role | ENUM | owner / member / viewer |
| invited_at | TIMESTAMPTZ | 초대일 |
| joined_at | TIMESTAMPTZ | 가입일 |

Unique: (organization_id, profile_id)

---

#### `content_types` (콘텐츠 유형)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | TEXT (PK) | 슬러그 (ai-music, ai-voice 등) |
| name | TEXT | 표시 이름 |
| description | TEXT | 설명 |
| icon | TEXT | 아이콘 식별자 |
| status | ENUM | active / coming_soon / disabled |
| request_schema | JSONB | 요청 폼 필드 스키마 |
| output_formats | TEXT[] | 지원 출력 포맷 배열 |
| max_revisions | INTEGER | 기본 최대 수정 횟수 |
| sort_order | INTEGER | 목록 노출 순서 |
| created_at | TIMESTAMPTZ | |

---

#### `projects` (프로젝트 / 콘텐츠 요청 건)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| requester_id | UUID (FK) | → profiles.id (요청자) |
| content_type_id | TEXT (FK) | → content_types.id |
| title | TEXT | 프로젝트 제목 |
| brief | JSONB | 요청 상세 (content_type별 스키마 기반) |
| status | ENUM | requested / in_review / in_progress / on_hold / review / revision / approved / delivered / archived / cancelled |
| priority | ENUM | low / normal / high / urgent |
| deadline | DATE | 납품 희망일 |
| internal_note | TEXT | 운영팀 내부 메모 (고객 미노출) |
| revision_count | INTEGER | 현재까지 수정 요청 횟수 |
| max_revisions | INTEGER | 허용 최대 수정 횟수 |
| delivered_at | TIMESTAMPTZ | 납품 완료일 |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `project_assignments` (담당자 배정)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| assignee_id | UUID (FK) | → profiles.id (담당 매니저) |
| assigned_by | UUID (FK) | → profiles.id (배정한 관리자) |
| assigned_at | TIMESTAMPTZ | |
| is_active | BOOLEAN | 현재 담당 여부 |

---

#### `project_versions` (결과물 버전)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| version_number | INTEGER | 버전 번호 (1, 2, 3...) |
| label | TEXT | 버전 라벨 (예: "v1 초안", "v2 수정본") |
| description | TEXT | 버전 설명 |
| uploaded_by | UUID (FK) | → profiles.id |
| is_final | BOOLEAN | 최종 납품 버전 여부 |
| created_at | TIMESTAMPTZ | |

---

#### `version_files` (버전별 파일)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| version_id | UUID (FK) | → project_versions.id |
| file_name | TEXT | 파일명 |
| file_path | TEXT | Supabase Storage 경로 |
| file_size | BIGINT | 파일 크기 (bytes) |
| mime_type | TEXT | MIME 타입 |
| duration_seconds | INTEGER | 음악/음성 파일 재생시간 (nullable) |
| created_at | TIMESTAMPTZ | |

---

#### `revision_requests` (수정 요청)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| version_id | UUID (FK) | → project_versions.id (어느 버전에 대한 수정인지) |
| requested_by | UUID (FK) | → profiles.id |
| description | TEXT | 수정 요청 내용 |
| attachments | TEXT[] | 참고 파일 경로 배열 |
| status | ENUM | pending / in_progress / resolved |
| resolved_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | |

---

#### `project_comments` (커뮤니케이션 스레드)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| author_id | UUID (FK) | → profiles.id |
| parent_id | UUID (FK, nullable) | → project_comments.id (답글) |
| body | TEXT | 댓글 내용 |
| is_internal | BOOLEAN | 운영팀 내부 메모 여부 (true면 고객 미노출) |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `project_status_logs` (상태 변경 이력)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| from_status | ENUM | 이전 상태 |
| to_status | ENUM | 변경된 상태 |
| changed_by | UUID (FK) | → profiles.id |
| reason | TEXT | 상태 변경 사유 (optional) |
| created_at | TIMESTAMPTZ | |

---

#### `archive_items` (아카이브)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| organization_id | UUID (FK) | → organizations.id |
| title | TEXT | 아카이브 항목 제목 |
| content_type_id | TEXT (FK) | → content_types.id |
| final_version_id | UUID (FK) | → project_versions.id |
| tags | TEXT[] | 검색용 태그 |
| archived_at | TIMESTAMPTZ | |

---

#### `notifications` (알림)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| recipient_id | UUID (FK) | → profiles.id |
| type | TEXT | 알림 유형 코드 |
| title | TEXT | 알림 제목 |
| body | TEXT | 알림 내용 |
| link | TEXT | 클릭 시 이동할 URL |
| is_read | BOOLEAN | 읽음 여부 |
| created_at | TIMESTAMPTZ | |

---

#### `audit_logs` (시스템 감사 로그)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| actor_id | UUID (FK) | → profiles.id |
| action | TEXT | 수행한 액션 코드 |
| target_type | TEXT | 대상 리소스 유형 |
| target_id | UUID | 대상 리소스 ID |
| metadata | JSONB | 추가 컨텍스트 데이터 |
| ip_address | INET | 요청 IP |
| created_at | TIMESTAMPTZ | |

---

## 8. 폴더 구조 설계

```
baikal-ai-content-studio/
├── public/
│   └── assets/                     정적 이미지, 로고 등
│
├── src/
│   ├── app/                        라우팅 엔트리
│   │   └── router.tsx
│   │
│   ├── features/                   기능 단위 모듈 (핵심)
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   └── authService.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   └── pages/
│   │   │
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   │   ├── ProjectCard/
│   │   │   │   ├── ProjectStatusBadge/
│   │   │   │   ├── ProjectTimeline/
│   │   │   │   ├── BriefForm/
│   │   │   │   └── RevisionForm/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   │   ├── ProjectListPage.tsx
│   │   │   │   ├── ProjectDetailPage.tsx
│   │   │   │   └── NewProjectPage.tsx
│   │   │   └── projectService.ts
│   │   │
│   │   ├── versions/
│   │   │   ├── components/
│   │   │   │   ├── VersionCard/
│   │   │   │   ├── VersionHistory/
│   │   │   │   └── FilePlayer/
│   │   │   ├── hooks/
│   │   │   └── versionService.ts
│   │   │
│   │   ├── revisions/
│   │   │   ├── components/
│   │   │   └── revisionService.ts
│   │   │
│   │   ├── comments/
│   │   │   ├── components/
│   │   │   │   ├── CommentThread/
│   │   │   │   └── CommentInput/
│   │   │   └── commentService.ts
│   │   │
│   │   ├── archive/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── pages/
│   │   │
│   │   ├── organizations/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── orgService.ts
│   │   │
│   │   ├── content-types/
│   │   │   ├── schemas/
│   │   │   │   ├── ai-music.schema.ts
│   │   │   │   ├── ai-voice.schema.ts
│   │   │   │   └── ai-script.schema.ts
│   │   │   └── contentTypeRegistry.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── components/
│   │   │   └── notificationService.ts
│   │   │
│   │   └── admin/
│   │       ├── components/
│   │       └── pages/
│   │           ├── AdminDashboardPage.tsx
│   │           ├── AdminProjectsPage.tsx
│   │           ├── AdminClientsPage.tsx
│   │           └── AdminSettingsPage.tsx
│   │
│   ├── shared/                     공통 컴포넌트 & 유틸
│   │   ├── components/
│   │   │   ├── ui/                 기본 UI 원자 컴포넌트
│   │   │   │   ├── Button/
│   │   │   │   ├── Badge/
│   │   │   │   ├── Modal/
│   │   │   │   ├── Toast/
│   │   │   │   ├── Dropdown/
│   │   │   │   ├── Input/
│   │   │   │   ├── FileUpload/
│   │   │   │   └── Spinner/
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout/
│   │   │   │   ├── AdminLayout/
│   │   │   │   ├── PublicLayout/
│   │   │   │   ├── Sidebar/
│   │   │   │   └── TopNav/
│   │   │   └── feedback/
│   │   │       ├── EmptyState/
│   │   │       └── ErrorBoundary/
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useToast.ts
│   │   │   └── usePermission.ts
│   │   └── utils/
│   │       ├── format.ts
│   │       ├── date.ts
│   │       └── statusColors.ts
│   │
│   ├── lib/
│   │   ├── supabase.ts             Supabase 클라이언트 초기화
│   │   └── queryClient.ts         React Query 클라이언트
│   │
│   ├── types/
│   │   ├── database.types.ts      Supabase 생성 타입
│   │   ├── project.types.ts
│   │   ├── user.types.ts
│   │   └── content.types.ts
│   │
│   └── constants/
│       ├── status.ts
│       ├── roles.ts
│       └── routes.ts
│
├── .env.local
├── .env.example
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 9. 화면 목록

### 9-1. Public 화면

| 화면 ID | 경로 | 화면명 | 설명 |
|---------|------|--------|------|
| PUB-01 | `/` | 랜딩 페이지 | 서비스 소개, CTA |
| PUB-02 | `/about` | 소개 | 회사/서비스 소개 |
| PUB-03 | `/services` | 서비스 소개 | 콘텐츠 유형별 소개 |
| PUB-04 | `/pricing` | 요금제 | 플랜 안내 |
| PUB-05 | `/contact` | 문의 | 데모 신청 / 문의 폼 |
| PUB-06 | `/login` | 로그인 | 이메일/비밀번호 로그인 |
| PUB-07 | `/signup` | 회원가입 | 가입 또는 초대 수락 |
| PUB-08 | `/forgot-password` | 비밀번호 찾기 | 이메일 재설정 링크 발송 |
| PUB-09 | `/reset-password` | 비밀번호 재설정 | 신규 비밀번호 입력 |

---

### 9-2. Client 화면

| 화면 ID | 경로 | 화면명 | 설명 |
|---------|------|--------|------|
| CLT-01 | `/dashboard` | 대시보드 | 요약 현황, 최근 프로젝트 |
| CLT-02 | `/projects` | 프로젝트 목록 | 전체 프로젝트 목록 + 필터 |
| CLT-03 | `/projects/new` | 새 콘텐츠 요청 | 콘텐츠 유형 선택 → 요청 폼 |
| CLT-04 | `/projects/:id` | 프로젝트 상세 | 탭 구조 상세 |
| CLT-05 | `/projects/:id/overview` | 요청 개요 | 요청 내용 + 현재 상태 + 타임라인 |
| CLT-06 | `/projects/:id/versions` | 버전 목록 | 결과물 버전별 목록 + 미리보기 |
| CLT-07 | `/projects/:id/revisions` | 수정 요청 | 수정 요청 작성 + 히스토리 |
| CLT-08 | `/projects/:id/comments` | 커뮤니케이션 | 댓글 스레드 |
| CLT-09 | `/projects/:id/downloads` | 납품 파일 | 최종 파일 다운로드 |
| CLT-10 | `/archive` | 아카이브 | 납품 완료 콘텐츠 보관함 |
| CLT-11 | `/archive/:id` | 아카이브 상세 | 보관 콘텐츠 상세 + 파일 |
| CLT-12 | `/team` | 팀 관리 | 조직 멤버 목록 + 초대 |
| CLT-13 | `/settings` | 계정 설정 | 프로필 / 알림 / 보안 |
| CLT-14 | `/notifications` | 알림 | 전체 알림 목록 |
| CLT-15 | `/support` | 지원 | 문의 / 티켓 |

---

### 9-3. Admin 화면

| 화면 ID | 경로 | 화면명 | 설명 |
|---------|------|--------|------|
| ADM-01 | `/admin` | 운영 대시보드 | 전체 현황 요약 |
| ADM-02 | `/admin/projects` | 전체 프로젝트 | 전체 프로젝트 목록 + 필터 |
| ADM-03 | `/admin/projects/:id` | 프로젝트 운영 | 담당자 배정 + 작업 관리 |
| ADM-04 | `/admin/projects/:id/generate` | AI 생성 작업 | 생성 옵션 입력 + 결과 업로드 |
| ADM-05 | `/admin/clients` | 고객 목록 | 전체 조직 목록 |
| ADM-06 | `/admin/clients/:id` | 고객 상세 | 조직 정보 + 멤버 + 프로젝트 |
| ADM-07 | `/admin/archive` | 전체 아카이브 | 전체 납품 아카이브 |
| ADM-08 | `/admin/content-types` | 콘텐츠 유형 관리 | 유형 목록 + 활성화/비활성화 |
| ADM-09 | `/admin/members` | 운영팀 계정 | 내부 사용자 관리 |
| ADM-10 | `/admin/reports` | 리포트 | 통계 차트 + 내보내기 |
| ADM-11 | `/admin/settings` | 플랫폼 설정 | 전역 설정값 관리 |
| ADM-12 | `/admin/audit-logs` | 감사 로그 | 시스템 활동 이력 |

---

## 10. 화면별 컴포넌트

### 랜딩 페이지 (PUB-01)

- `HeroSection` — 메인 헤드라인 + CTA 버튼
- `ServiceTypeGrid` — 콘텐츠 유형 카드 그리드
- `WorkflowSteps` — 요청→납품 프로세스 시각화
- `ClientLogos` — 고객사 로고 배너
- `PricingTeaser` — 요금제 요약
- `ContactCTA` — 데모 신청 섹션
- `TopNav` (Public)
- `Footer`

---

### 대시보드 (CLT-01)

- `StatsSummaryBar` — 전체 / 진행 중 / 완료 건수 요약
- `ProjectStatusChart` — 상태별 도넛 차트
- `RecentProjectList` — 최근 프로젝트 카드 목록
- `ActivityFeed` — 최근 활동 피드
- `QuickRequestButton` — 새 요청 빠른 접근
- `NotificationBell` — 상단 알림 아이콘
- `WelcomeBanner` — 첫 방문자 온보딩 안내

---

### 프로젝트 목록 (CLT-02)

- `ProjectListHeader` — 제목 + 새 요청 버튼
- `FilterBar` — 상태 / 콘텐츠 유형 / 날짜 필터
- `SearchInput`
- `ProjectCard` — 상태 배지, 제목, 유형, 날짜, 담당자 아바타
- `ProjectStatusBadge` — 색상 배지
- `SortControl` — 정렬 옵션
- `Pagination`
- `EmptyState` — 프로젝트 없을 때

---

### 새 콘텐츠 요청 (CLT-03)

- `ContentTypeSelector` — 유형 카드 선택 그리드
- `BriefFormRenderer` — content_type별 동적 폼 렌더러
  - `MusicBriefForm` (AI 음악)
  - `VoiceBriefForm` (AI 음성)
  - `ScriptBriefForm` (AI 스크립트)
- `ReferenceUploader` — 참고 파일 첨부
- `DeadlinePicker` — 납품 희망일 선택
- `FormProgressStepper` — 단계 표시 (유형선택→상세입력→확인→제출)
- `SubmitConfirmModal` — 제출 전 최종 확인

---

### 프로젝트 상세 (CLT-04 ~ CLT-09)

- `ProjectDetailHeader` — 프로젝트 제목 + 상태 배지 + 주요 액션 버튼
- `ProjectTabs` — Overview / Versions / Revisions / Comments / Downloads
- `ProjectTimeline` — 상태 변경 이력 타임라인
- `BriefSummaryCard` — 요청 내용 요약 카드
- `AssigneeAvatar` — 담당자 표시
- `VersionCard` — 버전 번호, 라벨, 업로드일, 파일 목록
- `FilePlayer` — 음악/음성 인라인 재생기
- `FileDownloadButton`
- `RevisionForm` — 수정 요청 작성 폼
- `RevisionHistoryList` — 수정 요청 이력
- `CommentThread` — 댓글 목록 + 답글
- `CommentInput` — 댓글 입력창
- `InternalNoteToggle` — 운영팀 내부 메모 토글 (운영팀 전용)
- `ApproveButton` — 최종 승인 버튼 + 확인 모달

---

### 아카이브 (CLT-10)

- `ArchiveSearchBar`
- `ArchiveTagFilter`
- `ArchiveContentTypeFilter`
- `ArchiveItemCard` — 제목, 유형, 납품일, 다운로드 버튼
- `Pagination`

---

### 운영 대시보드 (ADM-01)

- `OperationStatCards` — 대기 / 진행 중 / 오늘 납품 예정 수치 카드
- `ProjectStatusKanban` — 칸반 보드 (상태별 컬럼)
- `UrgentProjectList` — 긴급 / 마감 임박 프로젝트
- `AssignmentQueue` — 배정 대기 목록
- `ContentTypeBreakdown` — 콘텐츠 유형별 분포 차트
- `RecentActivityFeed`

---

### 프로젝트 운영 상세 (ADM-03)

- `ProjectDetailHeader` (운영자 뷰)
- `AssignmentPanel` — 담당자 배정 / 변경
- `StatusChangeControl` — 상태 강제 변경 드롭다운
- `InternalNoteEditor` — 내부 메모 작성/편집
- `VersionUploadPanel` — 결과물 버전 업로드
- `ClientBriefViewer` — 고객 요청서 열람
- `RevisionRequestViewer` — 수정 요청 내용 확인
- `CommentThread` (운영자 뷰 — 내부/외부 구분)
- `DeliverButton` — 납품 처리 버튼 + 확인 모달

---

## 11. MVP 범위 정의

### Phase 1 — 반드시 구현 (MVP)

#### 인증 & 권한
- [ ] 이메일/비밀번호 로그인
- [ ] 비밀번호 재설정
- [ ] 역할 기반 라우트 보호 (Client / Manager / Admin)
- [ ] 조직 초대 (이메일)

#### 콘텐츠 요청
- [ ] AI 음악 요청 폼
- [ ] AI 음성 요청 폼
- [ ] AI 스크립트 요청 폼
- [ ] 요청 제출 → 프로젝트 자동 생성

#### 프로젝트 관리
- [ ] 프로젝트 목록 (필터: 상태, 유형)
- [ ] 프로젝트 상세 (Overview / Versions / Revisions / Comments / Downloads 탭)
- [ ] 프로젝트 상태 추적 및 배지 표시
- [ ] 상태 변경 이력 타임라인

#### 결과물 관리
- [ ] 결과물 버전 업로드 (운영팀)
- [ ] 버전별 파일 목록 + 다운로드
- [ ] 음악/음성 인라인 재생
- [ ] 최종 승인 처리 (고객)
- [ ] 납품 처리 (운영팀)

#### 커뮤니케이션
- [ ] 프로젝트 댓글 (고객 ↔ 운영팀)
- [ ] 내부 메모 (운영팀 전용)
- [ ] 수정 요청 작성 + 이력

#### 알림
- [ ] 상태 변경 알림 (인앱)
- [ ] 이메일 알림 (납품 완료, 수정 요청 접수)

#### 운영 관리
- [ ] 운영 대시보드 (전체 현황)
- [ ] 전체 프로젝트 목록 + 담당자 배정
- [ ] 고객 조직 목록 조회

#### 아카이브
- [ ] 납품 완료 → 아카이브 자동 등록
- [ ] 아카이브 목록 + 검색

---

### Phase 2 — 2차 개발

- AI 영상 / AI 이미지 콘텐츠 유형 추가
- 고급 통계 리포트 (기간별, 조직별)
- 고객 포털 온보딩 투어
- 요금제 / 플랜 관리
- Supabase Storage 직접 링크 만료 처리
- 수정 횟수 초과 시 추가 요금 안내
- 대용량 파일 멀티파트 업로드

---

### Phase 3 — 3차 개발

- AI PPT / AI 제안서 / AI SNS 콘텐츠 유형
- 콘텐츠 유형 플러그인 등록 UI (관리자)
- SLA 추적 및 알림 (마감 D-1 경고)
- 조직별 커스텀 브랜딩 (로고, 색상)
- API 연동 (고객사 자체 시스템 연동)
- 감사 로그 고급 검색 / 내보내기
- Webhook 발송 설정

---

### Phase 4 — 향후

- AI 챗봇 콘텐츠 유형
- 멀티모달 번들 요청 (음악 + 영상 패키지)
- 화이트 레이블 서비스
- 엔터프라이즈 SSO (SAML/OIDC)
- 콘텐츠 사용 라이선스 관리

---

## 12. 왜 운영형 SaaS 플랫폼인가

### 일반 AI 콘텐츠 사이트 vs BAIKAL AI Content Studio

```
일반 AI 사이트:

사용자가 → AI 도구 직접 조작 → 결과물 즉시 받음 → 끝

문제점:
• 비전문가가 AI를 직접 조작해야 함
• 품질 관리 불가
• 납품 이력 없음
• 수정 프로세스 없음
• 조직 단위 관리 불가
• 계약 기반 서비스 불가
```

```
BAIKAL AI Content Studio:

고객이 요구사항 전달
      ↓
플랫폼이 요청 접수 + 프로젝트 생성
      ↓
운영팀 + AI 도구 → 품질 검토 → 결과물
      ↓
고객이 검토 + 피드백 (수정 요청)
      ↓
버전 관리 → 최종 승인 → 납품
      ↓
아카이브 영구 보관
```

### 운영형 SaaS인 이유 6가지

| # | 이유 | 설명 |
|---|------|------|
| 1 | **조직 단위 운영** | 개인이 아닌 기업/기관 전체를 고객 단위로 관리. 조직 내 여러 담당자가 협업 가능 |
| 2 | **품질 보증 프로세스** | AI 생성 후 운영팀 내부 검토 → 고객 확인 → 승인의 다단계 품질 관리 |
| 3 | **버전 & 수정 이력 관리** | 모든 결과물은 버전으로 관리되며 수정 요청과 연계된 이력이 영구 보관됨 |
| 4 | **납품 & 아카이브** | 콘텐츠는 단순 다운로드가 아닌 공식 납품 처리되고, 이후 아카이브에서 재활용 가능 |
| 5 | **계약 기반 서비스** | 플랜, 수정 허용 횟수, 납품 기한 등이 계약 조건으로 관리됨 |
| 6 | **멀티 콘텐츠 확장성** | 음악/음성/스크립트에서 시작해 영상/이미지/PPT까지 단일 플랫폼에서 통합 관리 가능한 구조 |

### 결론

BAIKAL AI Content Studio는 **AI를 도구로 사용하는 B2B 납품 플랫폼**이다.

고객이 AI를 배울 필요가 없다.
고객이 AI 도구를 선택할 필요가 없다.
고객은 **무엇을 원하는지**만 명확히 전달하면 된다.

플랫폼은 그 요구사항을 체계적으로 접수하고,
운영팀이 최적의 AI 도구와 프로세스로 결과물을 만들어,
검토, 수정, 승인, 납품의 전 과정을 추적하며
최종 결과물을 고객에게 **공식 납품**한다.

이것이 AI 음악 사이트가 아니라
**운영형 AI 콘텐츠 SaaS 플랫폼**인 이유다.

---

*설계 완료 — 다음 단계: 개발 착수*
