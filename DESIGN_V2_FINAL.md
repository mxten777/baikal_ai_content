# BAIKAL AI Content Studio — 플랫폼 설계 최종 확정 문서

> **Version 2.0 FINAL** | 작성일: 2026-06-28
> CTO 검토 9개 항목 전면 반영 | 개발 착수 기준 문서
> 코드·SQL·컴포넌트 코드 미포함 — 오직 설계만

---

## 목차

- [SECTION 1 — V2 전체 설계 요약](#section-1--v2-전체-설계-요약)
- [SECTION 2 — 최종 권한 구조](#section-2--최종-권한-구조)
- [SECTION 3 — 최종 메뉴 구조 (IA)](#section-3--최종-메뉴-구조-ia)
- [SECTION 4 — 최종 Workflow](#section-4--최종-workflow)
- [SECTION 5 — 최종 상태값 정의 (14개)](#section-5--최종-상태값-정의-14개)
- [SECTION 6 — 최종 ERD 설계 (20개 테이블)](#section-6--최종-erd-설계-20개-테이블)
- [SECTION 7 — 콘텐츠 유형 확장 구조](#section-7--콘텐츠-유형-확장-구조)
- [SECTION 8 — MVP 범위 재정의](#section-8--mvp-범위-재정의)
- [SECTION 9 — SaaS 운영 관점 검토](#section-9--saas-운영-관점-검토)
- [SECTION 10 — 최종 점수 및 잔존 리스크](#section-10--최종-점수-및-잔존-리스크)

---

## SECTION 1 — V2 전체 설계 요약

### 1-1. V1 대비 핵심 변경 사항

| 항목 | V1 (폐기) | V2 FINAL (확정) | 변경 이유 |
|------|-----------|-----------------|----------|
| 권한 구조 | Manager ⊃ Client 상속 계층 | Staff / Org 완전 분리 2트랙 | 내외부 경계 붕괴 방지 |
| 사용자 테이블 | `profiles` 단일 테이블 | `staff_users` + `organization_users` 분리 | 역할 혼재 방지 |
| 상태 수 | 10개 | 14개 | 실제 운영 단계 반영 |
| 상태 체계 | 단순 진행 상태 | 요청 단계 / 제작 단계 / 검토 단계 / 완료 단계 4그룹 | 단계별 책임 명확화 |
| 아카이브 | `archive_items` 별도 테이블 | ARCHIVED 상태 + `projects` 내 관리 | 중복 데이터 정규화 |
| 파일 메타데이터 | `duration_seconds` 하드코딩 | `file_metadata JSONB` | 유형별 메타데이터 확장 |
| 요금제 | `organizations.plan ENUM` | `plans` + `org_subscriptions` + `usage_limits` + `usage_records` | B2B 과금 필수 구조 |
| 요청서 저장 | 제출 시만 저장 | DRAFT 상태 + 자동 저장 | 고객 이탈 방지 |
| 수정 첨부파일 | `TEXT[]` | `revision_attachments` 독립 테이블 → `files` 연결 | 정규화 + 파일 관리 |
| SLA 관리 | `deadline` 하나 | 요청희망일 / 예정일 / 약속일 / 납품일 / SLA 상태 5개 | 납품 약속 추적 |
| 콘텐츠 유형 스키마 | `request_schema` 하나 | `request_form_schema` + `metadata_schema` 분리 | 요청 폼 vs 결과물 메타데이터 |
| 태그 | `TEXT[]` | `tags` + `project_tags` 정규화 | 검색 성능 |
| 내부 메모 | `projects.internal_note` | `comments.is_internal = true` | 단일 커뮤니케이션 채널 |
| 프로젝트 상세 UI | 5탭 | 4탭 통합 | UX 흐름 개선 |
| 파일 다운로드 | 직접 URL | `file_delivery_tokens` Signed Token | 보안 |

### 1-2. V2 핵심 설계 원칙

```
원칙 1 : Staff(내부)와 Org(외부)는 데이터 레벨에서 완전히 분리된다
원칙 2 : 모든 제한(요청 건수·수정 횟수·용량)은 Plans 테이블에서 정의된다
원칙 3 : 모든 파일은 files 테이블 하나에서 관리하고, 각 기능 테이블이 참조한다
원칙 4 : 콘텐츠 유형은 DB 스키마 변경 없이 추가 가능한 플러그인 구조다
원칙 5 : DRAFT 상태가 존재하며 자동 저장을 지원한다
원칙 6 : 모든 상태 변경은 activity_logs에 기록된다 (감사 추적)
원칙 7 : SLA는 프로젝트 레벨에서 3개 날짜(예정·약속·납품)로 추적된다
```

---

## SECTION 2 — 최종 권한 구조

### 2-1. 설계 원칙

V1의 근본적 결함: Manager가 Client 역할을 상속받아 내부/외부 경계가 모호했다.
V2 원칙: **Internal Staff와 External Organization은 완전히 독립된 2개의 역할 트랙이다.**
두 트랙은 동일한 플랫폼 안에 있지만, 역할 체계·접근 데이터·UI가 완전히 분리된다.

```
┌─────────────────────────────────────────────────────────┐
│                  BAIKAL Platform                         │
├──────────────────────┬──────────────────────────────────┤
│  Internal Staff      │  External Organization           │
│  (staff_users 테이블) │  (organization_users 테이블)     │
│                      │                                  │
│  Super Admin         │  Org Owner                       │
│  Administrator       │  Org Admin                       │
│  Manager             │  Org Member                      │
│  Operator            │  Viewer                          │
└──────────────────────┴──────────────────────────────────┘
```

### 2-2. Internal Staff 역할 정의

#### Operator (운영 실무자)
- 배정된 프로젝트만 조회
- 콘텐츠 제작 작업 수행 (결과물 업로드)
- 상태 변경: IN_PRODUCTION → INTERNAL_REVIEW
- 내부 댓글 작성
- 고객 외부 댓글 읽기 전용

#### Manager (운영 팀장 / 프로젝트 책임자)
- 전체 프로젝트 목록 조회
- 담당자(Operator) 배정 / 재배정
- 납품 예정일(estimated_delivery_date) 설정
- 상태 변경: ACCEPTED → PLANNING → IN_PRODUCTION, INTERNAL_REVIEW → CLIENT_REVIEW, REVISION_REQUESTED → IN_PRODUCTION, APPROVED → DELIVERED
- 고객 커뮤니케이션 스레드 참여
- 내부 댓글 작성
- 수정 요청 내용 검토 및 처리

#### Administrator (운영 관리자)
- Manager 권한 전체
- 고객 조직 생성 / 수정 / 비활성화
- Staff 계정 생성 (Manager, Operator)
- 프로젝트 강제 상태 변경 (모든 상태)
- 프로젝트 CANCELLED 처리
- 콘텐츠 유형 관리
- 기본 리포트 조회
- Prompt 템플릿 관리

#### Super Admin (플랫폼 최고 관리자)
- Administrator 권한 전체
- Administrator 계정 생성 / 해제
- Plans 생성 / 수정 / 폐기
- Org 구독 플랜 변경
- 플랫폼 전역 Settings 변경
- 전체 Activity Logs 조회
- 데이터 보관 정책 설정
- 시스템 감사 전체 접근

### 2-3. External Organization 역할 정의

#### Viewer (조회 전용)
- 소속 조직의 프로젝트 목록 읽기
- 납품 파일 다운로드 (DELIVERED, COMPLETED, ARCHIVED 건)
- 댓글 읽기 (외부 공개 댓글만)
- 요청 생성 불가 / 승인 불가 / 댓글 작성 불가

#### Org Member (조직 구성원)
- Viewer 권한 전체
- 콘텐츠 요청 생성 (DRAFT 포함)
- 자신이 요청한 프로젝트에 댓글 작성
- 자신이 요청한 결과물에 수정 요청 작성
- 최종 승인 불가 (Owner/Admin만 가능)

#### Org Admin (조직 관리자)
- Org Member 권한 전체
- 조직 내 모든 프로젝트의 댓글 작성 가능
- 조직 내 모든 프로젝트에 수정 요청 작성
- 최종 승인 권한 (APPROVED 처리)
- 팀 멤버 초대 및 역할 변경 (Owner 제외)

#### Org Owner (조직 소유자)
- Org Admin 권한 전체
- 팀 멤버 역할 변경 (전체, Owner 포함)
- 조직 설정 변경 (이름, 로고 등)
- 구독 플랜 정보 조회 (변경은 Super Admin)
- 조직 비활성화 요청

### 2-4. 권한 매트릭스

| 기능 | Viewer | Member | Org Admin | Org Owner | Operator | Manager | Admin | Super Admin |
|------|:------:|:------:|:---------:|:---------:|:--------:|:-------:|:-----:|:-----------:|
| 프로젝트 조회 (자기 조직) | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| 전체 프로젝트 조회 | — | — | — | — | △* | ✓ | ✓ | ✓ |
| 요청 생성 (Draft) | — | ✓ | ✓ | ✓ | — | — | — | — |
| 요청 제출 | — | ✓ | ✓ | ✓ | — | — | — | — |
| 수정 요청 작성 | — | △** | ✓ | ✓ | — | — | — | — |
| 외부 댓글 작성 | — | △** | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 내부 댓글 작성 | — | — | — | — | ✓ | ✓ | ✓ | ✓ |
| 최종 승인 | — | — | ✓ | ✓ | — | — | ✓ | ✓ |
| 파일 다운로드 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 담당자 배정 | — | — | — | — | — | ✓ | ✓ | ✓ |
| 결과물 업로드 | — | — | — | — | ✓ | ✓ | ✓ | ✓ |
| 납품 예정일 설정 | — | — | — | — | — | ✓ | ✓ | ✓ |
| 상태 변경 (운영) | — | — | — | — | △*** | ✓ | ✓ | ✓ |
| 상태 강제 변경 | — | — | — | — | — | — | ✓ | ✓ |
| 프로젝트 취소 | — | — | — | — | — | — | ✓ | ✓ |
| 고객 조직 관리 | — | — | — | — | — | — | ✓ | ✓ |
| Staff 계정 관리 | — | — | — | — | — | — | ✓ | ✓ |
| Plans 관리 | — | — | — | — | — | — | — | ✓ |
| 전역 설정 | — | — | — | — | — | — | — | ✓ |

*Operator: 배정된 프로젝트만
**Org Member: 자신이 요청한 프로젝트만
***Operator: IN_PRODUCTION → INTERNAL_REVIEW 전환만

### 2-5. 권한 체크 핵심 규칙

```
규칙 1: Staff 사용자는 고객 조직 데이터를 역할에 따라 접근 (조직 소속 무관)
규칙 2: Org 사용자는 자신이 소속된 organization_id의 데이터만 접근
규칙 3: is_staff = true인 사용자는 Client Portal 접근 불가, Admin Portal만 접근
규칙 4: is_staff = false인 사용자는 Admin Portal 접근 불가, Client Portal만 접근
규칙 5: 최종 승인(APPROVED)은 Org Admin 이상 또는 Admin 이상만 처리 가능
규칙 6: CANCELLED는 Admin 이상 또는 요청자가 DRAFT/SUBMITTED 상태에서만 처리 가능
```

---

## SECTION 3 — 최종 메뉴 구조 (IA)

### 3-1. Public (비로그인)

```
/ (랜딩 페이지)
│  ├── 서비스 소개 섹션 (AI 음악 / AI 음성 / AI 스크립트 / 향후 서비스)
│  ├── 워크플로우 소개 (요청→납품 5단계 시각화)
│  ├── 고객사 로고 배너
│  ├── 요금제 미리보기
│  └── CTA (데모 신청 / 시작하기)
│
├── /about                    서비스 / 회사 소개
├── /services                 콘텐츠 유형별 상세 소개
├── /pricing                  요금제 상세 비교
├── /contact                  데모 신청 / 일반 문의
├── /login                    로그인 (이메일 / 비밀번호)
├── /signup                   회원가입 (초대 링크 기반)
├── /forgot-password          비밀번호 찾기
└── /reset-password           비밀번호 재설정
```

---

### 3-2. Client Portal (고객 조직 사용자)

```
/portal
│
├── /portal/dashboard
│   [대시보드]
│   ├── 내 프로젝트 현황 요약 (상태별 건수)
│   ├── 플랜 사용량 (이번 달 요청 N건 / 한도 N건)
│   ├── 액션 필요 항목 (PENDING_INFO, CLIENT_REVIEW 강조 표시)
│   ├── 납품 예정 프로젝트 목록 (이번 주)
│   └── 최근 활동 피드
│
├── /portal/requests
│   [콘텐츠 요청]
│   ├── /portal/requests/new         새 요청 생성 (콘텐츠 유형 선택 → 브리프 폼)
│   ├── /portal/requests/drafts      임시 저장 요청 목록
│   └── (요청 생성 후 자동으로 /portal/projects/:id로 이동)
│
├── /portal/projects
│   [프로젝트 목록]
│   ├── 전체 목록 (상태 14개 필터 / 콘텐츠 유형 필터 / 날짜 범위 필터)
│   └── /portal/projects/:id
│       [프로젝트 상세 — 4탭 구조]
│       ├── ?tab=overview
│       │   요청 브리프 / 현재 상태 / 납품 예정일 / 타임라인 / SLA 상태
│       ├── ?tab=deliverables
│       │   결과물 버전 목록 / 파일 미리보기 / 수정 잔여 횟수 / 승인 버튼
│       ├── ?tab=messages
│       │   댓글 스레드 / 수정 요청 작성 / 수정 요청 이력
│       └── ?tab=files
│           납품 파일 다운로드 (Signed URL)
│
├── /portal/archive
│   [납품 완료 아카이브]
│   ├── ARCHIVED 상태 프로젝트 목록
│   ├── 콘텐츠 유형 / 태그 / 날짜 필터
│   └── /portal/archive/:id         아카이브 상세 + 파일 재다운로드
│
├── /portal/team
│   [팀 관리 — Org Owner/Admin만]
│   ├── 멤버 목록 (역할 표시)
│   ├── 멤버 초대 (이메일)
│   ├── 역할 변경
│   └── 멤버 비활성화
│
├── /portal/usage
│   [사용량 현황]
│   ├── 이번 달 요청 건수
│   ├── 스토리지 사용량
│   ├── 수정 횟수 사용 현황
│   └── 구독 플랜 정보 (변경은 운영팀 문의)
│
├── /portal/notifications        알림 목록
│
└── /portal/settings
    [설정]
    ├── /portal/settings/profile      프로필 (이름 / 프로필 이미지)
    ├── /portal/settings/notifications 알림 수신 설정
    ├── /portal/settings/security     비밀번호 변경 / 세션 관리
    └── /portal/settings/org          조직 설정 (Org Owner만)
```

---

### 3-3. Admin Portal (Manager / Administrator)

```
/admin
│
├── /admin/dashboard
│   [운영 대시보드]
│   ├── 긴급 처리 필요 항목 (OVERDUE / Urgent 우선순위)
│   ├── 배정 대기 건 (ACCEPTED 상태 미배정)
│   ├── 전체 프로젝트 상태별 현황
│   ├── 담당자별 워크로드 요약
│   └── 오늘 납품 예정 건 목록
│
├── /admin/projects
│   [전체 프로젝트 관리]
│   ├── 전체 목록 (상태 / 고객사 / 유형 / 우선순위 / SLA / 담당자 필터)
│   ├── 배정 대기 뷰 (ACCEPTED 미배정)
│   ├── 마감 임박 뷰 (SLA: DUE_SOON / OVERDUE)
│   └── /admin/projects/:id
│       [프로젝트 운영 상세 — 4탭]
│       ├── ?tab=brief         고객 요청 브리프 + 고객 조직 정보
│       ├── ?tab=work          담당자 배정 / 납품일 설정 / 상태 변경 / 결과물 업로드 / 품질 체크리스트
│       ├── ?tab=messages      외부(고객) 댓글 + 내부 메모 통합 (필터로 구분)
│       └── ?tab=history       상태 변경 이력 / 담당자 변경 이력 / 전체 활동 로그
│
├── /admin/clients
│   [고객 조직 관리]
│   ├── 전체 조직 목록 (플랜 / 상태 / 전담 매니저 표시)
│   └── /admin/clients/:id
│       [고객 조직 상세 — 3탭]
│       ├── ?tab=info     조직 정보 / 플랜 / 전담 매니저 / 사용량
│       ├── ?tab=members  멤버 목록 + 역할
│       └── ?tab=projects 조직 소속 프로젝트 이력
│
├── /admin/archive
│   [전체 아카이브]
│   ├── ARCHIVED/COMPLETED 전체 프로젝트 목록
│   ├── 고객사 / 콘텐츠 유형 / 태그 필터
│   └── 파일 재다운로드
│
├── /admin/content-types
│   [콘텐츠 유형 관리]
│   ├── 유형 목록 (활성/비활성 상태)
│   ├── request_form_schema 편집 (JSON 에디터)
│   ├── metadata_schema 편집
│   └── 활성화 / 비활성화 전환
│
├── /admin/team
│   [운영팀 관리 — Admin만]
│   ├── Staff 계정 목록
│   ├── 계정 생성 / 역할 변경
│   └── /admin/team/:id
│       Staff 상세 (전문 분야 / 현재 담당 건수 / 처리 이력)
│
├── /admin/notifications    운영팀 알림 목록
│
└── /admin/settings
    [관리자 설정 — Admin만]
    ├── /admin/settings/platform   플랫폼 기본 설정
    ├── /admin/settings/prompts    Prompt 템플릿 관리
    └── /admin/settings/notifications 알림 템플릿 설정
```

---

### 3-4. Super Admin Portal (Super Admin 전용)

```
/superadmin
│
├── /superadmin/dashboard
│   [시스템 전체 현황]
│   ├── 전체 조직 수 / 활성 프로젝트 수 / 이번 달 매출 요약
│   ├── 스토리지 사용량 전체
│   └── 이상 징후 감지 (오류율 / SLA 위반율)
│
├── /superadmin/plans
│   [요금제 관리]
│   ├── Plans 목록
│   ├── Plan 생성 / 수정 / 폐기
│   └── /superadmin/plans/:id     플랜 상세 (제한값 / 구독 현황)
│
├── /superadmin/subscriptions
│   [조직별 구독 관리]
│   ├── 전체 조직 구독 현황
│   ├── 플랜 강제 변경 (Admin 요청 처리)
│   └── 구독 일시 정지 / 복원
│
├── /superadmin/staff
│   [Administrator 계정 관리]
│   ├── Administrator 계정 목록
│   ├── Administrator 생성 / 해제
│   └── Staff 전체 목록 (읽기)
│
├── /superadmin/audit-logs
│   [감사 로그]
│   ├── 전체 activity_logs 조회
│   ├── 사용자별 / 리소스별 / 날짜별 필터
│   └── 로그 내보내기 (CSV)
│
├── /superadmin/settings
│   [전역 설정]
│   ├── 데이터 보관 정책 (파일 만료일 기본값 등)
│   ├── 파일 업로드 최대 용량 설정
│   ├── 이메일 발송 설정 (SMTP 등)
│   └── 기능 플래그 (Feature Flags)
│
└── /superadmin/system
    [시스템 상태]
    ├── Supabase Storage 사용량
    ├── 알림 발송 현황
    └── 오류 로그 요약
```

---

## SECTION 4 — 최종 Workflow

### 4-1. 전체 상태 흐름도

```
════════════════════════════════════════════════════════════════════════
                   BAIKAL AI Content Studio — 전체 Workflow
════════════════════════════════════════════════════════════════════════

[고객 - Client Portal]         [운영팀 - Admin Portal]        [시스템]
─────────────────────────────────────────────────────────────────────

① 요청서 작성 시작
   │                                                    → DRAFT 생성
   │ (자동 저장 30초 인터벌)
   │
   ▼
② 요청 제출
   │                                                    → SUBMITTED
   │                                                    → 운영팀 알림 발송
   │
   │             ③ 운영팀 요청서 검토
   │                      │
   │         ┌────────────┴────────────┐
   │         │                         │
   │    [추가 정보 필요]            [정보 충분]
   │         │                         │
   │         ▼                         │
   │   운영팀이 추가 정보 요청          │
   │   └→ 고객 알림 발송               │
   │         │                → PENDING_INFO
   │         │
   ◀─── 고객 추가 정보 제공 ──────────┤
   │                           (PENDING_INFO → SUBMITTED 자동 복귀)
   │                                         │
   │                         ④ 담당자 배정 + 납품 예정일 설정
   │                                         │
   │                                    → ACCEPTED
   │                                         │
   │                         ⑤ 기획 / 브리프 분석
   │                                         │
   │                                    → PLANNING
   │                                         │
   │                         ⑥ AI 생성 및 편집 작업 착수
   │                                         │
   │                                    → IN_PRODUCTION
   │                                         │
   │                         ⑦ 내부 품질 검토
   │                              │
   │                    ┌─────────┴─────────┐
   │                    │                   │
   │               [품질 미달]         [품질 통과]
   │                    │                   │
   │                    └→ IN_PRODUCTION    │
   │                    (재작업)            ▼
   │                                  → INTERNAL_REVIEW
   │                                        │
   │                         ⑧ 결과물 고객 전달
   │                                        │
   │                                   → CLIENT_REVIEW
   │                                   (고객 알림 발송)
   │
   ◀──── 결과물 확인 ──────────────────────┘
   │
   ├── [수정 요청] ──────────────────────── → REVISION_REQUESTED
   │                                         (운영팀 알림 발송)
   │                         ⑨ 수정 작업 착수
   │                                         │
   │                                    → IN_PRODUCTION (재진입)
   │                                    (위 ⑦, ⑧ 반복)
   │
   └── [최종 승인] ──────────────────────── → APPROVED
                                              (운영팀 알림 발송)
                            ⑩ 납품 처리 + 파일 패키징
                                              │
                                         → DELIVERED
                                         (고객 알림 발송)
   ◀──── 납품 파일 다운로드 ───────────────┘
   │
   │ (만족도 평가 — Phase 2)
   │
   └── [고객 수령 확인] ──────────────────── → COMPLETED
                                              (또는 N일 후 자동 전환)
                                              │
                                         → ARCHIVED (자동)
                            (프로젝트 아카이브 등록 완료)

─────────────────────────────────────────────────────────────────────
CANCELLED: DRAFT, SUBMITTED, PENDING_INFO, ACCEPTED, PLANNING 상태에서
           - 고객(요청자): DRAFT / SUBMITTED만 직접 취소 가능
           - Administrator: 모든 상태에서 취소 가능 (사유 필수)
           IN_PRODUCTION 이후: Administrator만 취소 가능
           DELIVERED / COMPLETED / ARCHIVED: 취소 불가
════════════════════════════════════════════════════════════════════════
```

### 4-2. 수정 요청 서브 플로우

```
CLIENT_REVIEW
     │
     └── 고객이 수정 요청 작성 (revision_requests 생성)
               │
               ▼
         REVISION_REQUESTED
               │
         수정 횟수 체크
               │
     ┌─────────┴────────────┐
     │                      │
 [횟수 초과]            [횟수 이내]
     │                      │
 안내 메시지               ▼
 + 새 프로젝트        IN_PRODUCTION
   생성 유도          (Manager 배정
                       또는 기존 담당자)
                           │
                     (⑦ 이후 반복)
```

### 4-3. PENDING_INFO 상태 비즈니스 규칙

```
PENDING_INFO 진입 조건:
  - Manager 또는 Administrator가 고객 추가 정보 필요 판단
  - SUBMITTED 또는 ACCEPTED 상태에서만 전환 가능

PENDING_INFO 탈출 조건:
  - 고객이 추가 정보 폼 제출 → 자동으로 SUBMITTED 복귀
  - 7 영업일 이내 고객 미응답 → 자동 CANCELLED (경고 알림 D-1, D-3 발송)

고객 화면:
  - 프로젝트 상세 상단에 "추가 정보 요청" 배너 표시
  - 구체적인 요청 내용과 입력 폼 제공
```

---

## SECTION 5 — 최종 상태값 정의 (14개)

> 상태 그룹: ① 요청 단계 (고객 주도) → ② 제작 단계 (운영팀 주도) → ③ 검토 단계 (쌍방) → ④ 완료 단계 → ✕ 종료 단계

---

### 그룹 ① — 요청 단계

| 항목 | 내용 |
|------|------|
| **상태 코드** | `DRAFT` |
| **한글명** | 작성 중 |
| **설명** | 고객이 요청서를 작성하고 있는 임시 저장 상태. 아직 제출하지 않음 |
| **다음 전환 가능 상태** | SUBMITTED (제출), CANCELLED (삭제) |
| **고객에게 노출** | ✓ (본인만) |
| **고객 액션** | 편집 / 제출 / 삭제 |
| **운영팀 액션** | 없음 (미제출 요청서 접근 불가) |
| **배지 색상** | Gray-400 (연회색) |
| **SLA 계산 시작** | ✗ |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `SUBMITTED` |
| **한글명** | 요청 접수됨 |
| **설명** | 고객이 요청서를 제출 완료. 운영팀 검토 대기 중 |
| **다음 전환 가능 상태** | PENDING_INFO, ACCEPTED, CANCELLED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 댓글 작성 / 직접 취소 (CANCELLED) |
| **운영팀 액션** | 요청서 검토 / 추가 정보 요청 / 담당자 배정 후 ACCEPTED |
| **배지 색상** | Gray-600 (짙은 회색) |
| **SLA 계산 시작** | ✓ (접수 시점 기준) |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `PENDING_INFO` |
| **한글명** | 추가 정보 요청 중 |
| **설명** | 운영팀이 고객에게 추가 정보를 요청한 상태. 고객 응답 대기 |
| **다음 전환 가능 상태** | SUBMITTED (고객 응답 후 자동), CANCELLED |
| **고객에게 노출** | ✓ (강조 표시 — Yellow 배너) |
| **고객 액션** | 추가 정보 폼 제출 (→ SUBMITTED 자동 복귀) |
| **운영팀 액션** | 요청 내용 수정, 취소 처리 |
| **배지 색상** | Yellow-500 (노랑) |
| **SLA 계산** | SLA 타이머 일시 정지 (고객 귀책 대기) |

---

### 그룹 ② — 제작 단계

| 항목 | 내용 |
|------|------|
| **상태 코드** | `ACCEPTED` |
| **한글명** | 수락됨 |
| **설명** | 운영팀이 요청서를 검토 완료하고 프로젝트로 정식 수락. 담당자 배정 및 납품 예정일 설정 완료 |
| **다음 전환 가능 상태** | PLANNING, CANCELLED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 댓글 작성 |
| **운영팀 액션** | 기획 착수 선언 (PLANNING으로 전환) |
| **배지 색상** | Blue-400 (연파랑) |
| **SLA 계산** | ✓ 납품 예정일 카운트다운 시작 |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `PLANNING` |
| **한글명** | 기획 중 |
| **설명** | 운영팀이 제작 방향 기획 및 브리프 분석 중. 필요 시 추가 질의 댓글 |
| **다음 전환 가능 상태** | IN_PRODUCTION, CANCELLED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 댓글 응답 (운영팀 질의에 답변) |
| **운영팀 액션** | 기획 완료 후 IN_PRODUCTION 전환 |
| **배지 색상** | Blue-500 (파랑) |
| **SLA 계산** | ✓ |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `IN_PRODUCTION` |
| **한글명** | 제작 중 |
| **설명** | AI 생성 및 편집 작업이 실제로 진행 중인 상태 |
| **다음 전환 가능 상태** | INTERNAL_REVIEW, CANCELLED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 댓글 작성 (운영팀이 확인) |
| **운영팀 액션** | 작업 완료 후 INTERNAL_REVIEW 전환 |
| **배지 색상** | Indigo-500 (인디고) |
| **SLA 계산** | ✓ |

---

### 그룹 ③ — 검토 단계

| 항목 | 내용 |
|------|------|
| **상태 코드** | `INTERNAL_REVIEW` |
| **한글명** | 내부 검토 중 |
| **설명** | Operator가 업로드한 결과물을 Manager가 내부 품질 기준으로 검토하는 단계 |
| **다음 전환 가능 상태** | CLIENT_REVIEW (품질 통과), IN_PRODUCTION (재작업), CANCELLED |
| **고객에게 노출** | ✓ (단, "검토 중"으로만 표시 — 내부 피드백 내용은 노출 안 함) |
| **고객 액션** | 없음 |
| **운영팀 액션** | 내부 품질 체크리스트 완료 / 통과 또는 재작업 지시 |
| **배지 색상** | Violet-500 (바이올렛) |
| **SLA 계산** | ✓ |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `CLIENT_REVIEW` |
| **한글명** | 고객 검토 중 |
| **설명** | 결과물이 고객에게 전달되어 확인을 기다리는 상태. 고객 알림 발송됨 |
| **다음 전환 가능 상태** | REVISION_REQUESTED, APPROVED, CANCELLED |
| **고객에게 노출** | ✓ (강조 표시 — Purple 배너, 액션 CTA) |
| **고객 액션** | 결과물 확인 / 수정 요청 작성 / 최종 승인 |
| **운영팀 액션** | 댓글 응답 / 대기 |
| **배지 색상** | Purple-500 (보라) |
| **SLA 계산** | ✓ (고객 검토 시간도 포함됨) |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `REVISION_REQUESTED` |
| **한글명** | 수정 요청됨 |
| **설명** | 고객이 결과물에 수정을 요청한 상태. 수정 내용이 revision_requests에 기록됨 |
| **다음 전환 가능 상태** | IN_PRODUCTION (재작업 착수), CANCELLED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 수정 요청 내용 보완 댓글 |
| **운영팀 액션** | 수정 요청 검토 후 IN_PRODUCTION 전환 |
| **배지 색상** | Orange-500 (오렌지) |
| **SLA 계산** | ✓ |

---

### 그룹 ④ — 완료 단계

| 항목 | 내용 |
|------|------|
| **상태 코드** | `APPROVED` |
| **한글명** | 승인됨 |
| **설명** | 고객이 최종 결과물을 승인 완료. 납품 처리 대기 |
| **다음 전환 가능 상태** | DELIVERED |
| **고객에게 노출** | ✓ |
| **고객 액션** | 없음 (기다리기) |
| **운영팀 액션** | 최종 파일 패키징 후 DELIVERED 전환 |
| **배지 색상** | Green-400 (연초록) |
| **SLA 계산** | SLA = DELIVERED 기준 |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `DELIVERED` |
| **한글명** | 납품 완료 |
| **설명** | 최종 파일이 납품 처리 완료. 고객이 다운로드 가능한 상태 |
| **다음 전환 가능 상태** | COMPLETED (고객 수령 확인 또는 N일 자동) |
| **고객에게 노출** | ✓ (다운로드 CTA) |
| **고객 액션** | 파일 다운로드 / 수령 확인 |
| **운영팀 액션** | 없음 (완료) |
| **배지 색상** | Green-500 (초록) |
| **SLA 상태** | DELIVERED (정시 여부 기록) |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `COMPLETED` |
| **한글명** | 완료 |
| **설명** | 고객이 수령 확인하거나, 납품 후 7일 경과 시 자동 전환. 프로젝트 최종 종결 |
| **다음 전환 가능 상태** | ARCHIVED (자동, 즉시) |
| **고객에게 노출** | ✓ |
| **고객 액션** | 납품 만족도 평가 제출 (Phase 2) |
| **운영팀 액션** | 없음 |
| **배지 색상** | Teal-500 (틸) |

---

| 항목 | 내용 |
|------|------|
| **상태 코드** | `ARCHIVED` |
| **한글명** | 보관됨 |
| **설명** | 완료된 프로젝트가 아카이브에 등록된 상태. projects 테이블에서 status = ARCHIVED로 관리 |
| **다음 전환 가능 상태** | 없음 (종결) |
| **고객에게 노출** | ✓ (아카이브 탭에서) |
| **고객 액션** | 파일 재다운로드 |
| **운영팀 액션** | 없음 |
| **배지 색상** | Slate-500 (슬레이트) |

---

### 그룹 ✕ — 종료 단계

| 항목 | 내용 |
|------|------|
| **상태 코드** | `CANCELLED` |
| **한글명** | 취소됨 |
| **설명** | 고객 또는 Administrator에 의해 취소된 프로젝트 |
| **다음 전환 가능 상태** | 없음 (종결) |
| **고객에게 노출** | ✓ |
| **고객 액션** | 없음 |
| **운영팀 액션** | 없음 (Admin만 취소 사유 기록) |
| **배지 색상** | Red-500 (빨강) |

---

### 상태 전환 허용 매트릭스 요약

```
상태              전환 가능 상태                  전환 주체
────────────────────────────────────────────────────────
DRAFT          → SUBMITTED                      고객
               → CANCELLED                      고객 (직접 삭제)
SUBMITTED      → PENDING_INFO                   Manager/Admin
               → ACCEPTED                       Manager/Admin
               → CANCELLED                      고객, Admin
PENDING_INFO   → SUBMITTED (자동)               시스템 (고객 제출 시)
               → CANCELLED                      Admin
ACCEPTED       → PLANNING                       Manager/Admin
               → CANCELLED                      Admin
PLANNING       → IN_PRODUCTION                  Manager/Admin
               → CANCELLED                      Admin
IN_PRODUCTION  → INTERNAL_REVIEW               Operator/Manager/Admin
               → CANCELLED                      Admin
INTERNAL_REVIEW→ CLIENT_REVIEW                  Manager/Admin
               → IN_PRODUCTION (재작업)          Manager/Admin
               → CANCELLED                      Admin
CLIENT_REVIEW  → REVISION_REQUESTED             Org Admin/Owner
               → APPROVED                       Org Admin/Owner
               → CANCELLED                      Admin
REVISION_REQ.. → IN_PRODUCTION                  Manager/Admin
               → CANCELLED                      Admin
APPROVED       → DELIVERED                      Manager/Admin
DELIVERED      → COMPLETED (수동 또는 7일 자동)  고객(수동), 시스템(자동)
COMPLETED      → ARCHIVED (자동, 즉시)           시스템
ARCHIVED       → (종결)                          —
CANCELLED      → (종결)                          —
```

---

## SECTION 6 — 최종 ERD 설계 (20개 테이블)

> SQL 미포함. 테이블 구조, 관계, 보안 고려사항만 정의.

---

### ERD 전체 관계도

```
plans ─────────< org_subscriptions >────── organizations
                                                │
                                      ┌─────────┼─────────┐
                                      │         │         │
                               organization_ usage_   projects
                               users      records       │
                                                   ┌────┼─────────┐
                                                   │    │         │
                                          content_   content_  content_
                                          requests  outputs  versions
                                               │              │
                                               │            files
                                               │
                                    ┌──────────┤
                                    │          │
                             revision_       comments
                             requests
                                │
                         revision_
                         attachments ──── files

staff_users (독립, organizations와 무관)

usage_limits ──── plans
prompt_templates
activity_logs ──── staff_users / organization_users
notifications ──── staff_users / organization_users
settings
content_types ──── content_requests
```

---

### 테이블 1: `staff_users` (내부 운영팀 사용자)

**목적**: 플랫폼 운영팀(Super Admin, Admin, Manager, Operator) 계정 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | Supabase auth.users.id |
| email | TEXT | UNIQUE, NOT NULL | 이메일 |
| full_name | TEXT | NOT NULL | 이름 |
| avatar_url | TEXT | | 프로필 이미지 |
| staff_role | ENUM | NOT NULL | super_admin / admin / manager / operator |
| specialty_types | TEXT[] | | 전담 콘텐츠 유형 코드 배열 (예: ['ai-music', 'ai-voice']) |
| is_active | BOOLEAN | DEFAULT true | 계정 활성 여부 |
| phone | TEXT | | 연락처 |
| timezone | TEXT | DEFAULT 'Asia/Seoul' | 시간대 |
| last_login_at | TIMESTAMPTZ | | 마지막 로그인 시각 |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **FK**: `id` → `auth.users.id`
- **관계**: 1:N → `activity_logs.actor_id`, `project_assignments.staff_id`, `comments.author_staff_id`
- **삭제 정책**: 소프트 삭제 (`is_active = false`), 하드 삭제 금지 (감사 로그 보존)
- **보안**: 고객 포털에서 이 테이블 접근 불가. RLS 적용 필수

---

### 테이블 2: `organizations` (고객 조직)

**목적**: 서비스를 구독하는 기업/기관 단위 조직 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| name | TEXT | NOT NULL | 조직명 |
| slug | TEXT | UNIQUE, NOT NULL | URL 식별자 (소문자-하이픈) |
| business_type | TEXT | | 기업 / 공공기관 / 연구소 / 복지기관 / 기타 |
| logo_url | TEXT | | 조직 로고 |
| account_manager_id | UUID | FK(staff_users) | 전담 운영 매니저 |
| primary_contact_name | TEXT | | 담당자 이름 |
| primary_contact_email | TEXT | | 담당자 이메일 |
| primary_contact_phone | TEXT | | 담당자 연락처 |
| is_active | BOOLEAN | DEFAULT true | 조직 활성 여부 |
| notes | TEXT | | 내부 메모 (고객 미노출) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **FK**: `account_manager_id` → `staff_users.id`
- **관계**: 1:N → `organization_users`, `projects`, `org_subscriptions`
- **삭제 정책**: 소프트 삭제 (`is_active = false`), 하드 삭제 금지
- **보안**: Org 사용자는 자신의 org_id 데이터만 조회 가능

---

### 테이블 3: `organization_users` (고객 조직 구성원)

**목적**: 조직에 소속된 고객 사용자 계정 및 역할 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | Supabase auth.users.id |
| organization_id | UUID | FK, NOT NULL | → organizations.id |
| email | TEXT | UNIQUE, NOT NULL | |
| full_name | TEXT | NOT NULL | |
| avatar_url | TEXT | | |
| org_role | ENUM | NOT NULL | org_owner / org_admin / org_member / viewer |
| invited_by | UUID | FK(nullable) | → organization_users.id |
| invited_at | TIMESTAMPTZ | | |
| joined_at | TIMESTAMPTZ | | |
| is_active | BOOLEAN | DEFAULT true | |
| last_login_at | TIMESTAMPTZ | | |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **FK**: `id` → `auth.users.id`, `organization_id` → `organizations.id`
- **Unique**: `(organization_id, email)`
- **삭제 정책**: 소프트 삭제 (`is_active = false`)
- **보안**: 자신의 organization_id와 동일한 데이터만 접근. staff_users 테이블 접근 금지

---

### 테이블 4: `plans` (요금제 정의)

**목적**: 플랜별 서비스 제한값 정의. 비즈니스 규칙의 중심

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| name | TEXT | NOT NULL | 플랜명 (Starter, Professional, Enterprise) |
| slug | TEXT | UNIQUE, NOT NULL | starter / professional / enterprise / custom |
| description | TEXT | | 플랜 설명 |
| monthly_request_limit | INTEGER | NOT NULL | 월 요청 가능 건수 (-1 = 무제한) |
| storage_limit_gb | DECIMAL | NOT NULL | 파일 스토리지 한도 (GB) |
| max_org_users | INTEGER | NOT NULL | 최대 조직 구성원 수 |
| max_concurrent_projects | INTEGER | NOT NULL | 동시 진행 프로젝트 수 (-1 = 무제한) |
| ai_credit_monthly | INTEGER | NOT NULL | 월 AI 생성 크레딧 (-1 = 무제한) |
| max_downloads_per_file | INTEGER | NOT NULL | 파일당 최대 다운로드 횟수 (-1 = 무제한) |
| default_max_revisions | INTEGER | NOT NULL | 기본 수정 허용 횟수 |
| sla_delivery_days | INTEGER | NOT NULL | SLA 보장 납품 소요 영업일 |
| support_level | ENUM | NOT NULL | basic / priority / dedicated |
| is_public | BOOLEAN | DEFAULT true | 공개 요금제 여부 (false = 커스텀/비공개) |
| is_active | BOOLEAN | DEFAULT true | |
| price_monthly_krw | INTEGER | | 월 요금 (표시용) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **삭제 정책**: 소프트 삭제 (기존 구독 영향 방지)
- **보안**: Super Admin만 생성/수정 가능. Org 사용자는 조회만 가능

---

### 테이블 5: `org_subscriptions` (조직 구독 현황)

**목적**: 조직별 현재 구독 중인 플랜과 상태 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| organization_id | UUID | FK, UNIQUE | → organizations.id |
| plan_id | UUID | FK, NOT NULL | → plans.id |
| status | ENUM | NOT NULL | active / suspended / expired / cancelled |
| started_at | TIMESTAMPTZ | NOT NULL | 구독 시작일 |
| expires_at | TIMESTAMPTZ | | 구독 만료일 (null = 무기한) |
| custom_request_limit | INTEGER | | 플랜 기본값 오버라이드 (협약 조직용) |
| custom_max_revisions | INTEGER | | |
| custom_storage_gb | DECIMAL | | |
| notes | TEXT | | 구독 관련 메모 |
| created_by | UUID | FK | → staff_users.id |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **FK**: `organization_id` → `organizations.id`, `plan_id` → `plans.id`
- **삭제 정책**: 하드 삭제 금지 (이력 보존)
- **비즈니스 규칙**: 조직당 활성 구독은 1개만 허용 (UNIQUE on org_id + status='active')

---

### 테이블 6: `usage_limits` (플랜별 제한값 스냅샷)

**목적**: 특정 시점의 조직 제한값을 캐싱. plans 변경 시에도 과거 기준 보존

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| organization_id | UUID | FK | → organizations.id |
| subscription_id | UUID | FK | → org_subscriptions.id |
| limit_type | ENUM | NOT NULL | monthly_requests / storage / concurrent_projects / revisions / downloads / users |
| limit_value | INTEGER | NOT NULL | 제한값 (-1 = 무제한) |
| reset_period | ENUM | | monthly / annual / never |
| effective_from | TIMESTAMPTZ | NOT NULL | 이 제한값이 적용된 시점 |
| effective_until | TIMESTAMPTZ | | 종료 시점 (null = 현재 유효) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **용도**: 월 초 자동 갱신 시 usage_records와 대조하여 한도 초과 여부 판단
- **보안**: Staff 읽기 가능. Org 사용자는 자기 조직 제한값만 조회

---

### 테이블 7: `usage_records` (사용량 기록)

**목적**: 조직의 실시간 사용량 추적 (요청 건수, 저장 용량, 크레딧 등)

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| organization_id | UUID | FK | → organizations.id |
| usage_type | ENUM | NOT NULL | request / storage / ai_credit / download / revision |
| quantity | DECIMAL | NOT NULL | 사용량 (건수, GB 등 단위는 usage_type에 따름) |
| related_project_id | UUID | FK(nullable) | → projects.id |
| related_file_id | UUID | FK(nullable) | → files.id |
| billing_period | TEXT | NOT NULL | 'YYYY-MM' 형식 (월별 집계용) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: 요청 생성, 파일 업로드, 다운로드 시 자동 INSERT
- **보안**: 조직별 접근 제한. 집계 조회만 허용 (개별 레코드는 Staff만)

---

### 테이블 8: `projects` (프로젝트)

**목적**: 하나의 콘텐츠 요청에서 납품까지의 전 주기를 하나의 프로젝트로 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| organization_id | UUID | FK, NOT NULL | → organizations.id |
| requester_id | UUID | FK, NOT NULL | → organization_users.id |
| content_type_id | TEXT | FK, NOT NULL | → content_types.type_code |
| title | TEXT | NOT NULL | 프로젝트 제목 |
| status | ENUM | NOT NULL | DRAFT / SUBMITTED / ... / ARCHIVED / CANCELLED |
| priority | ENUM | DEFAULT 'normal' | low / normal / high / urgent |
| requested_due_date | DATE | | 고객이 원하는 납품 희망일 |
| estimated_delivery_date | DATE | | 운영팀이 1차 예측한 납품 예정일 |
| promised_delivery_date | DATE | | 고객에게 공식 약속한 납품 예정일 |
| delivered_at | TIMESTAMPTZ | | 실제 납품 완료 시각 |
| sla_status | ENUM | DEFAULT 'NORMAL' | NORMAL / DUE_SOON / OVERDUE / DELIVERED |
| current_revision_count | INTEGER | DEFAULT 0 | 현재까지 수정 요청 횟수 |
| max_revisions | INTEGER | NOT NULL | 허용 최대 수정 횟수 (구독 기반) |
| final_version_id | UUID | FK(nullable) | → content_versions.id |
| draft_data | JSONB | | DRAFT 상태 임시 저장 데이터 |
| draft_last_saved_at | TIMESTAMPTZ | | 마지막 자동 저장 시각 |
| cancelled_at | TIMESTAMPTZ | | |
| cancelled_by | UUID | FK(nullable) | → staff_users.id |
| cancellation_reason | TEXT | | |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **FK**: 다수 (위 참조)
- **관계**: 1:N → `content_requests`, `content_outputs`, `content_versions`, `revision_requests`, `comments`, `activity_logs`, `usage_records`
- **삭제 정책**: 하드 삭제 금지. CANCELLED / ARCHIVED 상태로 종결
- **보안**: Org 사용자는 자신의 organization_id 프로젝트만 접근. Staff는 전체 접근

---

### 테이블 9: `content_types` (콘텐츠 유형 정의)

**목적**: 지원하는 AI 콘텐츠 유형의 요청 폼 스키마와 결과물 메타데이터 스키마를 플러그인형으로 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| type_code | TEXT | PK | ai-music / ai-voice / ai-script / ai-video / ... |
| type_name | TEXT | NOT NULL | "AI 음악" |
| type_name_en | TEXT | NOT NULL | "AI Music" |
| description | TEXT | | |
| icon | TEXT | | 아이콘 식별자 |
| is_active | BOOLEAN | DEFAULT true | 활성 여부 |
| is_coming_soon | BOOLEAN | DEFAULT false | "출시 예정" 표시 여부 |
| request_form_schema | JSONB | NOT NULL | 요청 브리프 폼 필드 정의 (JSON Schema Draft-7) |
| metadata_schema | JSONB | NOT NULL | 결과물 파일 메타데이터 구조 정의 |
| output_formats | TEXT[] | | 지원 출력 포맷 목록 |
| default_max_revisions | INTEGER | DEFAULT 2 | 이 유형의 기본 수정 허용 횟수 |
| estimated_turnaround_days | INTEGER | | 평균 납품 소요 영업일 |
| sort_order | INTEGER | DEFAULT 0 | 목록 노출 순서 |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **관계**: 1:N → `projects`, `content_requests`
- **삭제 정책**: 하드 삭제 금지 (기존 프로젝트 참조 보존). `is_active = false`로 비활성화
- **보안**: Admin 이상만 생성/수정 가능

---

### 테이블 10: `content_requests` (콘텐츠 요청 브리프)

**목적**: 고객이 제출한 콘텐츠 요청의 상세 브리프 내용 관리. projects 테이블과 분리하여 요청 데이터의 이력 보존

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| project_id | UUID | FK, NOT NULL | → projects.id |
| content_type_id | TEXT | FK, NOT NULL | → content_types.type_code |
| brief_data | JSONB | NOT NULL | 요청 폼 입력값 (content_type의 request_form_schema 기반) |
| reference_files | UUID[] | | → files.id 배열 (레퍼런스 파일) |
| additional_info | TEXT | | 자유형식 추가 정보 |
| submitted_at | TIMESTAMPTZ | | 제출 시각 |
| submitted_by | UUID | FK | → organization_users.id |
| version | INTEGER | DEFAULT 1 | 재제출 시 버전 증가 (PENDING_INFO 후 재제출) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: 1:N per project (재제출 시 새 레코드)
- **삭제 정책**: 하드 삭제 금지
- **보안**: 소속 조직 프로젝트만 접근. Staff 전체 접근

---

### 테이블 11: `content_outputs` (콘텐츠 결과물)

**목적**: 운영팀이 생성/편집한 결과물의 단위 관리. 하나의 콘텐츠 생성 작업의 결과

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| project_id | UUID | FK, NOT NULL | → projects.id |
| output_number | INTEGER | NOT NULL | 이 프로젝트의 N번째 결과물 |
| title | TEXT | | 결과물 제목 (예: "v1 초안", "v2 수정본") |
| description | TEXT | | 결과물 설명 (운영팀 작성) |
| created_by | UUID | FK, NOT NULL | → staff_users.id |
| is_final | BOOLEAN | DEFAULT false | 최종 납품 결과물 여부 |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: 1:N → `content_versions`
- **보안**: Staff만 생성 가능. Org 사용자는 조회만 가능 (자기 조직 프로젝트)

---

### 테이블 12: `content_versions` (콘텐츠 버전)

**목적**: 결과물의 파일 버전 이력 관리. 각 버전은 하나 이상의 파일로 구성됨

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| output_id | UUID | FK, NOT NULL | → content_outputs.id |
| project_id | UUID | FK, NOT NULL | → projects.id (조회 편의를 위한 비정규화) |
| version_number | INTEGER | NOT NULL | 버전 번호 (1, 2, 3...) |
| label | TEXT | | 버전 라벨 |
| notes | TEXT | | 버전 변경 내용 설명 |
| uploaded_by | UUID | FK, NOT NULL | → staff_users.id |
| is_published | BOOLEAN | DEFAULT false | 고객에게 공개된 버전 여부 |
| published_at | TIMESTAMPTZ | | 공개 시각 (CLIENT_REVIEW 전환 시) |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: 1:N → `files` (version_id FK를 통해)
- **보안**: 비공개 버전(is_published=false)은 고객 미노출

---

### 테이블 13: `files` (파일 통합 관리)

**목적**: 플랫폼의 모든 파일을 단일 테이블에서 관리. 결과물 파일, 레퍼런스 파일, 수정 요청 첨부 파일 모두 포함

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| organization_id | UUID | FK, NOT NULL | → organizations.id (소속 조직) |
| uploader_id | UUID | | 업로더 ID (staff 또는 org_user) |
| uploader_type | ENUM | NOT NULL | staff / org_user |
| file_purpose | ENUM | NOT NULL | output / reference / revision_attachment / profile |
| version_id | UUID | FK(nullable) | → content_versions.id (결과물 파일인 경우) |
| file_name | TEXT | NOT NULL | 원본 파일명 |
| storage_path | TEXT | NOT NULL | Supabase Storage 경로 |
| file_size_bytes | BIGINT | NOT NULL | 파일 크기 |
| mime_type | TEXT | NOT NULL | MIME 타입 |
| file_metadata | JSONB | | 콘텐츠 유형별 메타데이터 (아래 SECTION 7 참조) |
| is_final_deliverable | BOOLEAN | DEFAULT false | 최종 납품 파일 여부 |
| expires_at | TIMESTAMPTZ | | 파일 만료일 (null = 영구 보관) |
| is_deleted | BOOLEAN | DEFAULT false | 소프트 삭제 |
| deleted_at | TIMESTAMPTZ | | |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: N:1 → `content_versions`, N:N → `revision_requests` (revision_attachments 통해)
- **삭제 정책**: 소프트 삭제만. 파일 만료 후 배치 작업으로 Storage에서 실제 삭제
- **보안**: 소속 조직 파일만 접근. 결과물 파일은 Signed URL로만 다운로드 허용

---

### 테이블 14: `revision_requests` (수정 요청)

**목적**: 고객의 공식 수정 요청 관리. 수정 횟수 카운팅의 기준 단위

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| project_id | UUID | FK, NOT NULL | → projects.id |
| version_id | UUID | FK, NOT NULL | → content_versions.id (어느 버전에 대한 수정) |
| revision_number | INTEGER | NOT NULL | 이 프로젝트의 N번째 수정 요청 |
| requested_by | UUID | FK, NOT NULL | → organization_users.id |
| description | TEXT | NOT NULL | 수정 요청 내용 |
| status | ENUM | NOT NULL | pending / acknowledged / in_progress / resolved |
| acknowledged_by | UUID | FK(nullable) | → staff_users.id |
| acknowledged_at | TIMESTAMPTZ | | |
| resolved_at | TIMESTAMPTZ | | |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **관계**: 1:N → `revision_attachments`
- **비즈니스 규칙**: 생성 시 `projects.current_revision_count + 1` 확인. max_revisions 초과 시 생성 거부
- **삭제 정책**: 하드 삭제 금지

---

### 테이블 15: `revision_attachments` (수정 요청 첨부파일)

**목적**: 수정 요청에 첨부된 파일 연결. files 테이블을 참조하여 파일을 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| revision_request_id | UUID | FK, NOT NULL | → revision_requests.id |
| file_id | UUID | FK, NOT NULL | → files.id |
| sort_order | INTEGER | DEFAULT 0 | 첨부 순서 |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **Unique**: `(revision_request_id, file_id)`
- **삭제 정책**: 수정 요청 삭제 시 CASCADE 허용 (참조만 삭제, files 레코드는 보존)

---

### 테이블 16: `comments` (커뮤니케이션)

**목적**: 프로젝트 내 모든 커뮤니케이션을 단일 테이블로 관리. 외부(고객-운영팀 공유)와 내부(운영팀 전용) 구분

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| project_id | UUID | FK, NOT NULL | → projects.id |
| author_id | UUID | NOT NULL | 작성자 ID (staff_users.id 또는 organization_users.id) |
| author_type | ENUM | NOT NULL | staff / org_user |
| parent_id | UUID | FK(nullable) | → comments.id (답글) |
| body | TEXT | NOT NULL | 댓글 내용 |
| is_internal | BOOLEAN | DEFAULT false | 운영팀 내부 메모 여부 (true = 고객 미노출) |
| is_edited | BOOLEAN | DEFAULT false | |
| deleted_at | TIMESTAMPTZ | | Soft delete |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **보안**: `is_internal = true` 레코드는 RLS로 Org 사용자 접근 차단 필수
- **삭제 정책**: 소프트 삭제 (`deleted_at` 설정). 답글이 있는 댓글은 내용만 가림

---

### 테이블 17: `activity_logs` (활동 로그)

**목적**: 플랫폼의 모든 중요 이벤트를 기록. 감사 추적(Audit Trail)의 핵심

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| actor_id | UUID | NOT NULL | 행위자 ID |
| actor_type | ENUM | NOT NULL | staff / org_user / system |
| action_code | TEXT | NOT NULL | 액션 코드 (예: project.status_changed, file.uploaded) |
| action_category | ENUM | | project / file / user / billing / system |
| resource_type | TEXT | | 대상 리소스 유형 |
| resource_id | UUID | | 대상 리소스 ID |
| organization_id | UUID | FK(nullable) | 관련 조직 (조직별 로그 필터용) |
| project_id | UUID | FK(nullable) | 관련 프로젝트 (프로젝트별 로그 필터용) |
| before_state | JSONB | | 변경 전 상태 |
| after_state | JSONB | | 변경 후 상태 |
| metadata | JSONB | | 추가 컨텍스트 |
| ip_address | INET | | 요청 IP |
| user_agent | TEXT | | 브라우저/클라이언트 정보 |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **삭제 정책**: 하드 삭제 절대 금지. 보관 기간 정책에 따라 아카이빙만 허용
- **보안**: Super Admin만 전체 접근. Admin은 자신이 관리하는 조직 범위만

---

### 테이블 18: `notifications` (알림)

**목적**: 사용자별 알림 메시지 관리 (인앱 알림)

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| recipient_id | UUID | NOT NULL | 수신자 ID |
| recipient_type | ENUM | NOT NULL | staff / org_user |
| notification_type | TEXT | NOT NULL | 알림 유형 코드 (예: project.status_changed, delivery.completed) |
| title | TEXT | NOT NULL | 알림 제목 |
| body | TEXT | NOT NULL | 알림 내용 |
| action_url | TEXT | | 클릭 시 이동 URL |
| related_project_id | UUID | FK(nullable) | → projects.id |
| is_read | BOOLEAN | DEFAULT false | |
| read_at | TIMESTAMPTZ | | |
| email_sent | BOOLEAN | DEFAULT false | 이메일 발송 여부 |
| email_sent_at | TIMESTAMPTZ | | |
| created_at | TIMESTAMPTZ | DEFAULT now() | |

- **관계**: N:1 → `projects`
- **삭제 정책**: 30일 후 자동 삭제 허용 (읽은 알림)
- **보안**: 수신자만 자신의 알림 조회 가능

---

### 테이블 19: `prompt_templates` (AI 프롬프트 템플릿)

**목적**: 각 콘텐츠 유형별 AI 생성에 사용하는 프롬프트 템플릿 관리. 운영 효율화

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| content_type_id | TEXT | FK, NOT NULL | → content_types.type_code |
| name | TEXT | NOT NULL | 템플릿 이름 |
| description | TEXT | | |
| prompt_body | TEXT | NOT NULL | 프롬프트 내용 (변수 플레이스홀더 포함) |
| variables | JSONB | | 프롬프트 내 변수 목록과 설명 |
| is_active | BOOLEAN | DEFAULT true | |
| version | INTEGER | DEFAULT 1 | 템플릿 버전 |
| created_by | UUID | FK | → staff_users.id |
| created_at | TIMESTAMPTZ | DEFAULT now() | |
| updated_at | TIMESTAMPTZ | | |

- **보안**: Staff만 접근. Org 사용자 접근 금지 (프롬프트 노출 방지)

---

### 테이블 20: `settings` (플랫폼 전역 설정)

**목적**: 플랫폼 운영에 필요한 전역 설정값을 Key-Value 구조로 관리

| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| key | TEXT | PK | 설정 키 (예: default_file_expiry_days, max_upload_mb) |
| value | JSONB | NOT NULL | 설정값 (타입에 무관하게 JSONB로 저장) |
| description | TEXT | | 설정 설명 |
| is_public | BOOLEAN | DEFAULT false | 고객에게 공개 여부 |
| updated_by | UUID | FK(nullable) | → staff_users.id |
| updated_at | TIMESTAMPTZ | | |

- **보안**: Super Admin만 수정 가능. 공개 설정만 Org 사용자 조회 허용

---

## SECTION 7 — 콘텐츠 유형 확장 구조

### 7-1. 설계 원칙

```
모든 콘텐츠 유형은 content_types 테이블에 레코드로 등록된다.
DB 스키마 변경 없이 새 유형을 추가할 수 있다.
각 유형은 2개의 JSONB 스키마를 가진다:
  1. request_form_schema  — 고객이 작성하는 요청 브리프 폼 필드 정의
  2. metadata_schema      — 결과물 파일의 메타데이터 구조 정의
```

### 7-2. request_form_schema 구조 (JSON Schema Draft-7 기반)

각 필드는 다음 속성을 가진다:

```
{
  "fields": [
    {
      "key": "mood",             // 내부 식별자
      "label": "분위기",          // 표시 라벨
      "type": "select|text|textarea|number|boolean|file|multi-select|range",
      "required": true,
      "options": [...],          // select, multi-select 전용
      "placeholder": "...",
      "helper_text": "...",
      "min": 0,                  // number, range 전용
      "max": 999,
      "group": "기본 정보"        // 폼 섹션 그룹핑
    }
  ]
}
```

### 7-3. metadata_schema 구조

```
{
  "fields": [
    {
      "key": "duration_seconds",
      "label": "재생 시간 (초)",
      "type": "integer",
      "unit": "seconds"
    }
  ]
}
```

---

### 7-4. 콘텐츠 유형별 스키마 정의

#### AI 음악 (`ai-music`) — Phase 1

**request_form_schema 주요 필드**

| 필드 키 | 라벨 | 타입 | 필수 | 옵션 예시 |
|---------|------|------|------|-----------|
| purpose | 제작 목적 | select | ✓ | 기업 홍보 / 행사 BGM / 광고 음악 / 방송 음악 / 기타 |
| mood | 분위기 키워드 | multi-select | ✓ | 밝은 / 웅장한 / 잔잔한 / 긴장감 / 감동적 / 경쾌한 |
| genre | 장르 | select | ✓ | 팝 / 클래식 / 전자음악 / 재즈 / 오케스트라 / 어쿠스틱 |
| bpm_range | BPM 범위 | range | | min:60, max:180 |
| duration_seconds | 길이 (초) | number | ✓ | |
| has_vocal | 보컬 포함 여부 | boolean | ✓ | |
| reference_url | 레퍼런스 URL | text | | |
| reference_files | 참고 파일 첨부 | file | | |
| additional_notes | 추가 요청 사항 | textarea | | |

**metadata_schema 필드**

| 필드 키 | 타입 | 단위 |
|---------|------|------|
| duration_seconds | integer | s |
| bpm | integer | bpm |
| key | string | (예: C Major, A Minor) |
| sample_rate | integer | Hz |
| bit_depth | integer | bit |
| format | string | wav / mp3 / flac |
| mood_tags | string[] | |

---

#### AI 음성 (`ai-voice`) — Phase 1

**request_form_schema 주요 필드**

| 필드 키 | 라벨 | 타입 | 필수 |
|---------|------|------|------|
| purpose | 제작 목적 | select | ✓ | IVR 안내멘트 / 광고 보이스오버 / 행사 멘트 / 나레이션 |
| script_input_type | 스크립트 입력 방식 | select | ✓ | 직접 입력 / 파일 첨부 |
| script_text | 스크립트 내용 | textarea | △ (직접 입력 시) |
| script_file | 스크립트 파일 | file | △ (파일 첨부 시) |
| voice_gender | 성별 | select | ✓ | 남성 / 여성 / 중성 |
| voice_age | 나이대 | select | ✓ | 10대 / 20-30대 / 40-50대 / 60대 이상 |
| tone | 톤 | multi-select | ✓ | 따뜻한 / 전문적 / 친근한 / 권위적 / 차분한 |
| language | 언어 | select | ✓ | 한국어 / 영어 / 일본어 / 중국어 |
| speaking_speed | 말하기 속도 | select | ✓ | 느리게 / 보통 / 빠르게 |
| emotion | 감정 | select | | 중립 / 긍정적 / 진지한 / 활기찬 |

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| duration_seconds | integer |
| language | string |
| voice_gender | string |
| voice_age_range | string |
| speaking_speed | string |
| format | string |
| sample_rate | integer |

---

#### AI 스크립트 (`ai-script`) — Phase 1

**request_form_schema 주요 필드**

| 필드 키 | 라벨 | 타입 | 필수 |
|---------|------|------|------|
| purpose | 제작 목적 | select | ✓ | 영상 나레이션 / 광고 카피 / 방송 원고 / 이벤트 대본 / 보도자료 |
| target_audience | 대상 청중 | text | ✓ | |
| length_type | 분량 기준 | select | ✓ | 자수 / 분량(분) |
| length_value | 분량 값 | number | ✓ | |
| tone_manner | 톤 앤 매너 | multi-select | ✓ | 공식적 / 친근한 / 설득적 / 정보전달형 |
| required_keywords | 반드시 포함할 키워드 | text | | |
| excluded_words | 사용 금지 단어 | text | | |
| reference_files | 참고 자료 첨부 | file | | |
| additional_notes | 추가 사항 | textarea | | |

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| word_count | integer |
| page_count | integer |
| language | string |
| format | string |

---

#### AI 영상 (`ai-video`) — Phase 2

**request_form_schema 주요 필드** (예시)

| 필드 키 | 라벨 | 타입 |
|---------|------|------|
| purpose | 제작 목적 | select |
| duration_seconds | 영상 길이 | number |
| resolution | 해상도 | select | 4K / FHD / HD |
| aspect_ratio | 화면 비율 | select | 16:9 / 9:16 / 1:1 |
| has_narration | 나레이션 포함 | boolean |
| has_bgm | 배경음악 포함 | boolean |
| style | 영상 스타일 | multi-select |
| reference_url | 레퍼런스 영상 URL | text |

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| duration_seconds | integer |
| resolution | string |
| frame_rate | integer |
| aspect_ratio | string |
| format | string |
| codec | string |
| file_size_mb | decimal |

---

#### AI 이미지 (`ai-image`) — Phase 2

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| width_px | integer |
| height_px | integer |
| dpi | integer |
| color_mode | string | RGB / CMYK |
| has_transparency | boolean |
| format | string |
| ai_style | string |

---

#### AI PPT (`ai-ppt`) — Phase 3

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| slide_count | integer |
| aspect_ratio | string |
| theme | string |
| has_animation | boolean |
| language | string |
| format | string |

---

#### AI SNS 콘텐츠 (`ai-sns`) — Phase 3

**특이사항**: 단일 파일이 아닌 "파일 세트"가 하나의 납품 단위.
`content_versions` 하나에 여러 `files`가 플랫폼별로 묶임.

**request_form_schema 추가 필드**

| 필드 키 | 라벨 | 타입 |
|---------|------|------|
| platforms | 타겟 플랫폼 | multi-select | Instagram / YouTube / TikTok / Facebook / X |
| format_types | 콘텐츠 포맷 | multi-select | 피드 / 릴스 / 스토리 / 썸네일 |
| count_per_platform | 플랫폼당 파일 수 | number |

**metadata_schema 필드**

| 필드 키 | 타입 |
|---------|------|
| platform | string |
| format_type | string |
| width_px | integer |
| height_px | integer |
| file_set_count | integer |
| format | string |

---

## SECTION 8 — MVP 범위 재정의

### Phase 1 — MVP (이번 개발에서 반드시 구현)

#### 핵심 원칙
- 실제 운영 가능한 완성된 플로우
- AI 음악 / AI 음성 / AI 스크립트 3개 유형
- DRAFT → ARCHIVED 전체 상태 흐름
- B2B 기본 운영 요소 (Plans, SLA, 수정 횟수 관리)

#### 인증 & 계정

| 기능 | 비고 |
|------|------|
| 이메일/비밀번호 로그인 | Supabase Auth |
| 비밀번호 재설정 | 이메일 링크 |
| Staff 포털 / Client 포털 분리 라우팅 | is_staff 기준 |
| 초대 기반 조직 멤버 가입 | 이메일 초대 링크 |
| 역할 기반 접근 제어 | 4가지 Org 역할 / 4가지 Staff 역할 |

#### 플랜 & 사용량

| 기능 | 비고 |
|------|------|
| 기본 플랜 3종 DB 등록 | Starter / Professional / Enterprise |
| 조직별 플랜 할당 (Admin 수동) | |
| 월 요청 건수 한도 체크 (제출 시) | usage_records 기반 |
| 수정 횟수 한도 체크 (수정 요청 시) | max_revisions 기반 |
| Client 포털 사용량 현황 화면 | |

#### 콘텐츠 요청 & Draft

| 기능 | 비고 |
|------|------|
| 콘텐츠 유형 선택 화면 | 3종 |
| 유형별 동적 브리프 폼 | request_form_schema 기반 렌더링 |
| DRAFT 자동 저장 (30초 인터벌) | draft_data JSONB |
| 임시 저장 목록 | /portal/requests/drafts |
| 레퍼런스 파일 첨부 | files 테이블 |
| 요청 제출 (SUBMITTED) | usage_records 기록 |

#### 프로젝트 전 주기 관리

| 기능 | 비고 |
|------|------|
| 전체 14개 상태 구현 | 상태 전환 규칙 적용 |
| PENDING_INFO 상태 + 고객 추가 정보 폼 | |
| 납품 예정일 3개 (estimated / promised / delivered) | |
| SLA 상태 4개 (NORMAL / DUE_SOON / OVERDUE / DELIVERED) | |
| 상태 변경 → activity_logs 기록 | |
| 상태 변경 → notifications 생성 | |
| 프로젝트 취소 정책 (권한별) | |

#### 결과물 관리

| 기능 | 비고 |
|------|------|
| 결과물 버전 업로드 (Operator/Manager) | content_versions + files |
| file_metadata JSONB 저장 | 유형별 메타데이터 |
| 음악/음성 인라인 재생 | |
| 버전 고객 공개 처리 (is_published) | CLIENT_REVIEW 전환 시 |
| 최종 승인 (Org Admin/Owner만) | APPROVED 전환 |
| 납품 처리 (Manager) | DELIVERED 전환 |
| Signed URL 기반 파일 다운로드 | 만료 처리 포함 |
| COMPLETED 자동 전환 (7일 후) | 시스템 배치 |
| ARCHIVED 자동 등록 (COMPLETED 즉시) | |

#### 커뮤니케이션

| 기능 | 비고 |
|------|------|
| 외부 댓글 (고객 ↔ 운영팀) | comments.is_internal = false |
| 내부 댓글 (운영팀 전용) | comments.is_internal = true |
| 공식 수정 요청 작성 | revision_requests |
| 수정 요청 첨부 파일 | revision_attachments → files |
| 수정 이력 조회 | |

#### 알림

| 기능 | 비고 |
|------|------|
| 인앱 알림 (핵심 10개 이벤트) | notifications 테이블 |
| 이메일 알림 (상태 변경, 납품 완료) | Supabase Edge Function |
| 알림 수신 설정 | settings 또는 별도 preference |

#### 운영팀 기능

| 기능 | 비고 |
|------|------|
| 운영 대시보드 (긴급 건, 배정 대기, SLA 현황) | |
| 전체 프로젝트 목록 (다중 필터) | |
| 담당자 배정 (드롭다운 + 현재 담당 건수 표시) | |
| 납품 예정일 설정 | |
| 고객 조직 목록 + 플랜 관리 | |
| 운영팀 계정 관리 (Manager, Operator) | |
| 콘텐츠 유형 활성화/비활성화 | |

---

### Phase 2 — 2차 개발

| 기능 | 이유 |
|------|------|
| AI 영상 / AI 이미지 콘텐츠 유형 | file_metadata 구조 이미 준비됨 |
| 납품 만족도(CSAT) 수집 화면 | project_csat 테이블 Phase 2 추가 |
| 지원 티켓 시스템 | MVP는 댓글로 대체 |
| 감사 로그 조회 화면 (Admin) | DB 기록은 Phase 1부터 |
| 운영 통계 리포트 (기간별, 조직별) | |
| 담당자 워크로드 상세 뷰 | |
| 마감 캘린더 뷰 | |
| 벌크 다운로드 (ZIP) | |
| 요청 템플릿 저장 / 재사용 | |
| 구독 / 플랜 관리 화면 (Admin) | MVP는 DB 직접 관리 |
| 버전 비교 뷰 (v1 vs v2) | |
| 알림 설정 상세 화면 | |
| SLA 자동 D-1 경보 배치 | |

---

### Phase 3 — 3차 개발

| 기능 | 이유 |
|------|------|
| AI PPT / AI 제안서 콘텐츠 유형 | |
| AI SNS 콘텐츠 (번들 납품 구조) | 파일 세트 개념 추가 필요 |
| 조직별 커스텀 브랜딩 | |
| Webhook 발송 설정 | |
| 계약 / 인보이스 관리 | |
| SLA 자동 모니터링 시스템 | |
| 고객사 내부 결재 (다단계 승인) | |
| 멀티 언어 (한국어/영어) | |
| 고급 아카이브 검색 | |
| 알림 이메일 템플릿 편집 | |

---

### Phase 4 — 향후

| 기능 |
|------|
| AI 챗봇 콘텐츠 유형 |
| 멀티모달 번들 요청 (음악 + 영상 패키지) |
| 엔터프라이즈 SSO (SAML/OIDC) |
| 화이트 레이블 서비스 |
| API 공개 (고객사 자체 시스템 연동) |

---

## SECTION 9 — SaaS 운영 관점 검토

### 9-1. 확장성 (Scalability)

| 항목 | 평가 | 근거 |
|------|------|------|
| 콘텐츠 유형 확장 | ★★★★★ | content_types JSONB 스키마로 DB 변경 없이 추가 가능 |
| 사용자 수 확장 | ★★★★☆ | staff_users / organization_users 분리로 각각 독립 확장 가능 |
| 파일 유형 확장 | ★★★★★ | file_metadata JSONB로 유형 무관 메타데이터 저장 |
| 플랜 구조 확장 | ★★★★★ | plans 테이블 레코드 추가로 새 플랜 생성 가능 |
| 상태 확장 | ★★★☆☆ | ENUM 변경 시 DB 마이그레이션 필요 |
| 다국어 확장 | ★★★☆☆ | 현재 한국어 중심. type_name_en 추가됐지만 전면 i18n은 Phase 3 |

### 9-2. 운영성 (Operability)

| 항목 | 평가 | 근거 |
|------|------|------|
| 담당자 배정 | ★★★★☆ | 워크로드 표시로 합리적 배정 가능 |
| SLA 추적 | ★★★★☆ | 3개 날짜 + sla_status로 납품 약속 관리 |
| 긴급 건 처리 | ★★★★★ | 대시보드에 OVERDUE + urgent priority 전용 뷰 |
| 내부 품질 관리 | ★★★☆☆ | INTERNAL_REVIEW 상태는 있지만 체크리스트 DB화는 미정 |
| 운영팀 전문 분야 | ★★★★☆ | specialty_types 배열로 콘텐츠 유형별 담당자 구분 |
| 감사 추적 | ★★★★★ | activity_logs로 모든 이벤트 기록 |

### 9-3. 보안성 (Security)

| 항목 | 평가 | 근거 |
|------|------|------|
| 데이터 격리 | ★★★★★ | Staff / Org 완전 분리, organization_id 기반 RLS |
| 파일 접근 제어 | ★★★★★ | Signed URL + 만료 처리 |
| 내부 댓글 보호 | ★★★★★ | is_internal RLS 적용 필수 명시 |
| 감사 로그 불변성 | ★★★★★ | 하드 삭제 금지 정책 |
| 프롬프트 보호 | ★★★★★ | prompt_templates Org 접근 차단 |
| 계정 탈취 방지 | ★★★☆☆ | 2FA / MFA는 설계에 미포함 (Phase 2 검토 필요) |
| OWASP 대응 | ★★★★☆ | Input validation은 request_form_schema JSON Schema로 커버 |

### 9-4. 과금 가능성 (Billing Readiness)

| 항목 | 평가 | 근거 |
|------|------|------|
| 플랜별 제한 | ★★★★★ | plans + usage_limits + usage_records 3단계 구조 |
| 사용량 추적 | ★★★★★ | usage_records로 실시간 기록 |
| 초과 시 처리 | ★★★★☆ | 한도 초과 시 거부 로직 설계됨 |
| 커스텀 협약 | ★★★★★ | org_subscriptions.custom_* 컬럼으로 개별 조직 예외 처리 |
| 결제 시스템 연동 | ★★★☆☆ | 외부 결제(Stripe 등)와 연동 구조는 Phase 3. 현재 표시용 가격만 |

### 9-5. 고객 사용성 (Client UX)

| 항목 | 평가 | 근거 |
|------|------|------|
| Draft 자동 저장 | ★★★★★ | 30초 인터벌 자동 저장 |
| 진행 현황 가시성 | ★★★★★ | 14개 상태 + 납품 예정일 + SLA 상태 표시 |
| 수정 횟수 인지 | ★★★★★ | 실시간 "수정 N회 중 M회 사용" 표시 |
| 액션 필요 안내 | ★★★★★ | PENDING_INFO, CLIENT_REVIEW 강조 배너 |
| 파일 다운로드 | ★★★★☆ | Signed URL로 안전한 다운로드. 벌크 ZIP은 Phase 2 |
| 커뮤니케이션 | ★★★★☆ | 댓글 + 수정 요청 분리로 채널 명확 |
| 아카이브 재활용 | ★★★★☆ | ARCHIVED 상태 프로젝트에서 파일 재다운로드 가능 |

### 9-6. 관리자 사용성 (Admin UX)

| 항목 | 평가 | 근거 |
|------|------|------|
| 긴급 건 가시성 | ★★★★★ | 대시보드 상단 고정 긴급 섹션 |
| 워크로드 분산 | ★★★★☆ | 배정 시 현재 담당 건수 표시 |
| SLA 모니터링 | ★★★★☆ | sla_status 필드로 필터 가능. 자동 경보는 Phase 2 |
| 내/외부 채널 분리 | ★★★★★ | is_internal 플래그로 명확 분리 |
| 전담 매니저 | ★★★★☆ | organizations.account_manager_id 로 고객사 전담 |
| 감사 추적 | ★★★★★ | activity_logs 전체 조회 |

### 9-7. 향후 AI 연동성 (AI Integration Readiness)

| 항목 | 평가 | 근거 |
|------|------|------|
| 프롬프트 관리 | ★★★★★ | prompt_templates 테이블로 유형별 프롬프트 DB화 |
| 요청 데이터 구조화 | ★★★★★ | content_requests.brief_data JSONB로 AI 입력 파라미터화 가능 |
| 결과물 메타데이터 | ★★★★★ | file_metadata JSONB로 AI 생성 파라미터 역추적 가능 |
| 멀티모달 확장 | ★★★★☆ | 현재 단일 유형 요청. 번들 요청은 Phase 4 |
| AI 자동화 연결 | ★★★☆☆ | 현재 운영팀 수동 작업. AI API 직접 연동 구조는 미정 |

---

## SECTION 10 — 최종 점수 및 잔존 리스크

### 10-1. 최종 점수

**V2 FINAL 설계 점수: 87점 / 100점**

```
항목별 점수
──────────────────────────────────────────────────────────
서비스 목적 / 방향성           : 20/20  (명확, 일관됨)
IA / 메뉴 구조 (4포털)        : 15/15  (Public/Client/Admin/SuperAdmin 완전 분리)
권한 설계 (Staff/Org 분리)    : 14/15  (MFA 미포함만 감점)
Workflow (14상태)             : 14/15  (자동 전환 트리거 세부 정의 미비)
DB / ERD (20 테이블)          : 17/20  (결제 연동, MFA, 알림 preference 테이블 별도 미설계)
확장성                        :  7/15  (콘텐츠 유형 확장은 완벽, 상태 ENUM 확장 약점)
합계                          : 87/100
──────────────────────────────────────────────────────────
```

### 10-2. V1 → V2 점수 향상 근거

| 항목 | V1 | V2 | 향상 이유 |
|------|:--:|:--:|----------|
| 권한 구조 | 8 | 14 | Staff/Org 완전 분리, 4레벨 각각 정의 |
| DB 정규화 | 8 | 17 | archive_items 제거, TEXT[] 정규화, 파일 단일화 |
| 확장성 | 7 | 11 | JSONB 스키마, file_metadata, 플러그인 유형 |
| Workflow | 9 | 14 | 14상태, PENDING_INFO, INTERNAL_REVIEW 추가 |
| B2B 요소 | 0 | 15 | Plans, Subscriptions, Usage 3단계 구조 |

### 10-3. 잔존 리스크 및 향후 해결 과제

#### 🔴 높은 우선순위 — 개발 착수 전 결정 필요

| # | 리스크 | 내용 | 권장 조치 |
|---|--------|------|----------|
| R-01 | ENUM 확장 경직성 | 상태값이 DB ENUM으로 관리되면 새 상태 추가 시 마이그레이션 필요 | TEXT 타입 + CHECK CONSTRAINT로 변경 검토 |
| R-02 | 파일 만료 처리 자동화 | files.expires_at 기반 실제 Storage 삭제 배치가 설계에 없음 | Supabase Cron 또는 Edge Function 배치 설계 필요 |
| R-03 | COMPLETED 자동 전환 | DELIVERED 후 7일 자동 COMPLETED 전환 트리거가 미설계 | 배치 작업 또는 Supabase pg_cron 설계 명시 필요 |
| R-04 | MFA (다중 인증) | 고가치 B2B 계정에 2FA가 없음 | Supabase Auth MFA 옵션 활성화 여부 결정 |

#### 🟡 중간 우선순위 — Phase 2 전 해결

| # | 리스크 | 내용 | 권장 조치 |
|---|--------|------|----------|
| R-05 | 알림 preference 테이블 미설계 | 사용자별 알림 수신 설정 테이블이 없음 | `notification_preferences` 테이블 Phase 1에 추가 권장 |
| R-06 | 결제 시스템 미연동 | usage_records는 있지만 실제 청구(Stripe 등) 연동 구조 없음 | Phase 2 결제 연동 시 invoice 테이블 추가 필요 |
| R-07 | SNS 번들 납품 구조 | ai-sns 유형의 파일 세트 개념이 현재 구조에서 표현 약함 | Phase 3 구현 전 content_versions 구조 재검토 필요 |
| R-08 | 내부 품질 체크리스트 DB화 | INTERNAL_REVIEW 단계의 체크리스트가 운영팀 암묵지로만 존재 | `quality_checklists` 테이블 Phase 2 추가 검토 |

#### 🟢 낮은 우선순위 — Phase 3 이후 검토

| # | 리스크 | 내용 |
|---|--------|------|
| R-09 | 다국어(i18n) | content_types에 type_name_en만 추가됨. 전체 UI 다국어는 미설계 |
| R-10 | 다단계 결재 | 고객사 내부 팀원 요청 → 팀장 승인 구조 미설계 (Phase 3) |
| R-11 | AI API 직접 연동 | 현재는 운영팀 수동 업로드 구조. AI API 자동 생성 파이프라인 미설계 |
| R-12 | 대용량 파일 업로드 | 영상 파일(수 GB) 멀티파트 업로드 처리 방식 미정 |

---

### 10-4. 개발 착수 전 최종 체크리스트

```
[필수 결정 사항]
□ R-01: 상태값을 ENUM으로 할지 TEXT + CHECK로 할지 결정
□ R-02: 파일 만료 배치 작업 방식 결정 (Cron / Edge Function)
□ R-03: COMPLETED 자동 전환 7일 기준 최종 확인
□ R-04: MVP에 MFA 포함 여부 결정

[설계 문서 추가 필요]
□ Supabase RLS 정책 설계 문서 (개발 직전 단계)
□ 이메일 알림 발송 이벤트 목록 (10개 핵심 이벤트 정의)
□ Signed URL 만료 시간 정책 (다운로드용 / 프리뷰용 구분)
□ Storage Bucket 구조 설계 (파일 유형별 버킷 분리 여부)
```

---

## 부록 A — 테이블 목록 요약

| # | 테이블명 | 목적 | Phase |
|---|---------|------|-------|
| 1 | staff_users | 내부 운영팀 사용자 | 1 |
| 2 | organizations | 고객 조직 | 1 |
| 3 | organization_users | 고객 조직 구성원 | 1 |
| 4 | plans | 요금제 정의 | 1 |
| 5 | org_subscriptions | 조직 구독 현황 | 1 |
| 6 | usage_limits | 플랜별 제한값 스냅샷 | 1 |
| 7 | usage_records | 사용량 기록 | 1 |
| 8 | projects | 프로젝트 전 주기 | 1 |
| 9 | content_types | 콘텐츠 유형 정의 | 1 |
| 10 | content_requests | 요청 브리프 | 1 |
| 11 | content_outputs | 결과물 단위 | 1 |
| 12 | content_versions | 결과물 버전 | 1 |
| 13 | files | 파일 통합 관리 | 1 |
| 14 | revision_requests | 수정 요청 | 1 |
| 15 | revision_attachments | 수정 첨부파일 | 1 |
| 16 | comments | 커뮤니케이션 | 1 |
| 17 | activity_logs | 감사 로그 | 1 |
| 18 | notifications | 알림 | 1 |
| 19 | prompt_templates | AI 프롬프트 | 1 |
| 20 | settings | 전역 설정 | 1 |
| 21 | notification_preferences | 알림 수신 설정 | 1* |
| 22 | project_csat | 납품 만족도 | 2 |
| 23 | support_tickets | 지원 티켓 | 2 |
| 24 | quality_checklists | 품질 체크리스트 | 2 |

*21번은 R-05 리스크로 Phase 1 포함 권장

---

## 부록 B — 상태 전환 요약표

| 상태 | 그룹 | 고객 표시 | 고객 액션 | 배지색 | SLA |
|------|------|----------|----------|--------|-----|
| DRAFT | 요청 | ✓ | 편집/제출/삭제 | Gray-400 | ✗ |
| SUBMITTED | 요청 | ✓ | 댓글/취소 | Gray-600 | 시작 |
| PENDING_INFO | 요청 | ✓ 강조 | 정보 제출 | Yellow-500 | 정지 |
| ACCEPTED | 제작 | ✓ | 댓글 | Blue-400 | 재개 |
| PLANNING | 제작 | ✓ | 댓글 | Blue-500 | ✓ |
| IN_PRODUCTION | 제작 | ✓ | 댓글 | Indigo-500 | ✓ |
| INTERNAL_REVIEW | 검토 | ✓ (간략) | 없음 | Violet-500 | ✓ |
| CLIENT_REVIEW | 검토 | ✓ 강조 | 승인/수정요청 | Purple-500 | ✓ |
| REVISION_REQUESTED | 검토 | ✓ | 댓글 | Orange-500 | ✓ |
| APPROVED | 완료 | ✓ | 없음 | Green-400 | — |
| DELIVERED | 완료 | ✓ | 다운로드/수령확인 | Green-500 | 기록 |
| COMPLETED | 완료 | ✓ | 만족도 평가(Ph2) | Teal-500 | — |
| ARCHIVED | 완료 | ✓ | 재다운로드 | Slate-500 | — |
| CANCELLED | 종료 | ✓ | 없음 | Red-500 | — |

---

*V2 FINAL 설계 확정 완료*
*다음 단계: Supabase 테이블 생성 SQL → RLS 정책 → 인증 구현 → 프로젝트 CRUD 순으로 개발 착수*
