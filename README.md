# BAIKAL AI Content Studio

> AI 기반 콘텐츠 제작 의뢰·관리 SaaS 플랫폼

---

## 개요

**BAIKAL AI Content Studio**는 기업 고객이 AI 음악, 보이스, 스크립트 등 다양한 AI 콘텐츠를 의뢰하고, 운영팀이 제작·납품·피드백을 통합 관리할 수 있는 B2B SaaS 플랫폼입니다.

고객(Client Portal)과 운영팀(Admin Portal), 플랫폼 관리자(Super Admin Portal)가 각자의 역할에 맞는 전용 인터페이스를 가지며, 역할 간 데이터 경계가 엄격하게 분리됩니다.

---

## 핵심 기능

### Client Portal (고객)
- AI 콘텐츠 제작 요청 (3단계 위자드: 유형 선택 → 브리프 작성 → 확인)
- 프로젝트 진행 상황 추적 (4단계 추상화: 요청 접수 → 제작 진행 → 검토 및 수정 → 완료)
- 결과물 확인 및 다운로드
- 수정 요청 등록
- 조직 멤버 및 사용량 관리

### Admin Portal (운영팀)
- 작업 큐 관리 (신규 요청 / 진행중 / 수정 요청 / 납품 예정 / SLA 위험)
- 프로젝트 전체 목록 — 다중 필터 + 정렬
- 프로젝트 상세 — 6탭 구조 (개요 / 요청서 / 파일·버전 / 수정 요청 / 댓글 / 활동 로그)
- 고객사 관리 — 구독 현황, 사용량 모니터링
- 수정 요청 관리

### Super Admin Portal (플랫폼 관리자)
- 전체 조직·구독 현황 대시보드
- 요금제(Plans) 관리
- Staff 계정 관리
- 사용량 분석
- 시스템 설정 / 감사 로그

---

## 기술 스택

| 분류 | 기술 |
|---|---|
| 프레임워크 | React 18 + TypeScript 5 |
| 빌드 도구 | Vite 5 |
| 스타일링 | Tailwind CSS 3 |
| 라우팅 | React Router v6 |
| 서버 상태 | TanStack Query v5 |
| 폼 | React Hook Form + Zod |
| 백엔드 | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| 아이콘 | Lucide React |
| 애니메이션 | Framer Motion |
| 알림 | React Hot Toast |

---

## 시스템 구조

### 권한 체계

두 개의 독립적인 사용자 트랙으로 구성됩니다.

```
┌─────────────────────────────────────────────────────────┐
│                  BAIKAL Platform                         │
├──────────────────────┬──────────────────────────────────┤
│  Internal Staff      │  External Organization           │
│  (staff_users)       │  (organization_users)            │
│                      │                                  │
│  Super Admin         │  Org Owner                       │
│  Administrator       │  Org Admin                       │
│  Manager             │  Org Member                      │
│  Operator            │  Viewer                          │
└──────────────────────┴──────────────────────────────────┘
```

### 포털 분기

| 사용자 역할 | 접속 포털 | 경로 |
|---|---|---|
| Super Admin / Administrator | Super Admin Portal | `/super/*` |
| Manager / Operator | Admin Portal | `/admin/*` |
| Org Owner / Admin / Member / Viewer | Client Portal | `/portal/*` |

### 프로젝트 상태 (14개)

운영팀에는 14개 내부 상태가 그대로 표시되며, 고객에게는 4단계로 추상화됩니다.

```
[요청 단계]
DRAFT → SUBMITTED → PENDING_INFO

[제작 단계]
ACCEPTED → PLANNING → IN_PRODUCTION → INTERNAL_REVIEW

[검토 단계]
CLIENT_REVIEW → REVISION_REQUESTED → APPROVED

[완료 단계]
DELIVERED → COMPLETED → ARCHIVED / CANCELLED
```

### DB 구조 (20개 테이블)

```
settings / staff_users / plans / content_types
organizations / org_subscriptions / usage_limits / usage_records
organization_users / projects / content_requests / content_outputs
content_versions / files / revision_requests / revision_attachments
comments / notifications / activity_logs / file_delivery_tokens
```

---

## 프로젝트 구조

```
src/
├── components/          # 공통 컴포넌트
│   ├── auth/            # RequireAuth, PermissionGate 등
│   ├── common/          # ErrorBoundary, Logo 등
│   ├── layout/          # AppShell, SidebarNav, TopBar 등
│   └── ui/              # Button, Input, Card, Badge 등
├── constants/           # 라우트 상수
├── contexts/            # AuthContext
├── features/            # 기능별 훅·컴포넌트 (projects 등)
├── hooks/               # useAuth, usePermission
├── lib/                 # supabase, queryClient, projectStatus 등
├── mock/                # 개발용 Mock 데이터
├── portals/
│   ├── admin/           # Admin Portal 레이아웃 + 페이지
│   ├── portal/          # Client Portal 레이아웃 + 페이지
│   ├── public/          # 로그인, 404 등
│   └── super/           # Super Admin Portal 레이아웃 + 페이지
├── services/            # Supabase API 서비스 레이어
└── types/               # TypeScript 타입 (tables, auth, enums 등)
```

---

## 개발 환경 설정

### 사전 요구사항

- Node.js 18+
- npm 9+

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env.local
# .env.local에 Supabase URL과 Anon Key 입력

# 개발 서버 시작
npm run dev
```

개발 서버: `http://localhost:3000`

### 개발용 Mock 계정

Supabase 연결 없이 아래 계정으로 로그인 가능합니다 (비밀번호: `test1234`).

| 이메일 | 역할 | 포털 |
|---|---|---|
| `super@test.com` | Super Admin | `/super/dashboard` |
| `admin@test.com` | Administrator | `/super/dashboard` |
| `operator@test.com` | Operator | `/admin/dashboard` |
| `client@test.com` | Org Owner | `/portal/dashboard` |

### 빌드

```bash
npm run build
```

---

## 개발 진행 현황

### 완료 (Sprint 1–2)

| 포털 | 화면 | 상태 |
|---|---|---|
| 공통 | 로그인, 권한 가드, 레이아웃 | ✅ |
| Client Portal | 대시보드 | ✅ |
| Client Portal | 프로젝트 목록 (필터/검색) | ✅ |
| Client Portal | 새 콘텐츠 요청 (3단계 위자드) | ✅ |
| Client Portal | 수정 요청 목록 | ✅ |
| Client Portal | 납품함 | ✅ |
| Client Portal | 알림 | ✅ |
| Client Portal | 조직 설정 | ✅ |
| Admin Portal | 운영 대시보드 | ✅ |
| Admin Portal | 작업 큐 (5탭) | ✅ |
| Admin Portal | 프로젝트 관리 (테이블+필터) | ✅ |
| Admin Portal | 프로젝트 상세 (6탭+작업 패널) | ✅ |
| Admin Portal | 고객사 관리 | ✅ |
| Admin Portal | 수정 요청 관리 | ✅ |
| Super Admin | 전체 대시보드 | ✅ |

### 예정 (Sprint 3+)

- 프로젝트 상태 변경 (Supabase 연결)
- 파일 업로드 / 납품
- 댓글 / 수정 요청 저장
- Super Admin 포털 전체 화면
- RLS 정책 적용
- 알림 실시간 구독 (Supabase Realtime)

---

## 환경 변수

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 라이선스

Private — All rights reserved.
