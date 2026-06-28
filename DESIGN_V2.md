# BAIKAL AI Content Studio — 설계 문서 Version 2

> 버전 2.0 | 작성일: 2026-06-28
> CTO 관점 비판적 검토 + 전면 개선 설계
> 코드, SQL, 컴포넌트 코드는 포함하지 않는다.

---

## PART 0 — CTO 비판적 검토 (V1 설계 분석)

### 종합 평가

**V1 설계 점수: 62점 / 100점**

```
항목별 점수
──────────────────────────────────────────
서비스 목적 / 방향성           : 18/20  (명확하고 차별성 있음)
IA / 메뉴 구조                : 12/15  (기본 구조는 양호, Admin 영역 부족)
권한 설계                     :  8/15  (심각한 구조적 결함)
Workflow                      :  9/15  (흐름은 있으나 엣지 케이스 누락)
DB / ERD 설계                 :  8/20  (정규화 문제 다수, B2B 필수 요소 누락)
확장성                        :  7/15  (구조는 있으나 실제 확장 시 문제 발생)
합계                          : 62/100
──────────────────────────────────────────
```

---

### 검토 1. 확장성이 부족한 부분

#### 문제 1-1: `profiles.role`이 전역 단일 역할
현재 설계에서 사용자는 플랫폼 전체에 하나의 역할을 가진다.
실제로는 **A 조직에서는 Owner, B 조직에서는 Viewer**가 될 수 있어야 한다.
역할이 `profiles` 테이블에 박혀 있으면 이 구조가 불가능하다.

#### 문제 1-2: `version_files.duration_seconds` 하드코딩
AI 음악/음성에만 의미 있는 컬럼이 파일 테이블에 박혀 있다.
AI 영상 → 해상도, 프레임레이트, 코덱
AI 이미지 → 해상도(px), 색상 모드, DPI
AI PPT → 슬라이드 수, 테마, 페이지 크기
각 콘텐츠 유형마다 파일 메타데이터 구조가 다르다.
`duration_seconds` 하나로는 Phase 2부터 바로 막힌다.

#### 문제 1-3: `content_types.request_schema`만 있고 검증 규칙 없음
요청 폼 스키마를 JSONB로 저장하는 것은 좋은 아이디어이나,
각 필드의 validation 규칙, 필수 여부, 기본값 정의가 없다.
향후 새 콘텐츠 유형 추가 시 스키마만 등록하면 폼이 자동 생성되려면
더 정교한 JSON Schema 구조가 필요하다.

#### 문제 1-4: 콘텐츠 유형별 담당 매니저 구분 없음
AI 영상은 영상 전문 매니저가, AI 음악은 음악 전문 매니저가 담당해야 한다.
현재 설계는 모든 매니저가 모든 콘텐츠를 처리할 수 있는 구조다.
콘텐츠 유형이 늘어날수록 이 문제는 심각해진다.

#### 문제 1-5: SNS 콘텐츠 "번들" 개념 없음
AI SNS 콘텐츠는 단일 파일이 아니다.
인스타그램 피드 이미지 5장 + 캡션 텍스트 + 해시태그 세트가 하나의 납품 단위다.
현재 `version_files`는 단순 파일 목록이라 이 구조를 표현하기 어렵다.

---

### 검토 2. DB 정규화가 필요한 부분

#### 문제 2-1: `archive_items` 테이블이 `projects`와 중복
`archive_items`는 다음 컬럼을 가진다:
- `project_id` → 이미 projects에 있음
- `organization_id` → projects.organization_id로 조인 가능
- `title` → projects.title과 동일
- `content_type_id` → projects.content_type_id와 동일
- `final_version_id` → projects에 컬럼 추가하면 됨
- `tags` → 별도 `project_tags` 테이블로 정규화 필요

`archive_items`를 별도로 두는 것은 데이터 중복이다.
`projects.status = ARCHIVED` + `projects.final_version_id` 컬럼으로 충분하다.

#### 문제 2-2: `revision_requests.attachments TEXT[]`가 비정규화
첨부 파일 경로를 TEXT 배열로 저장하면:
- 파일별 메타데이터(파일명, 크기, 업로드일)를 저장할 수 없다
- 파일 삭제/수정이 불가능하다
- 파일을 찾으려면 배열 전체를 스캔해야 한다
별도 `revision_attachments` 테이블로 분리해야 한다.

#### 문제 2-3: `projects.internal_note`와 `project_comments.is_internal` 중복
내부 메모가 두 곳에 있다.
- `projects.internal_note`: 단일 텍스트 필드
- `project_comments.is_internal = true`: 이력 관리 가능

`internal_note`를 제거하고 `project_comments`로 통합하는 것이 맞다.

#### 문제 2-4: `organizations.plan`이 ENUM이고 플랜 정의 테이블 없음
요금제 정보가 organizations 테이블의 ENUM 컬럼 하나다.
실제 운영 시 플랜별 제한값(월 요청 건수, 파일 용량, 수정 허용 횟수)이 필요하다.
이 값들이 하드코딩되어 있으면 플랜 변경 시 코드를 수정해야 한다.
`plans` 테이블을 별도로 두고 조직이 구독해야 한다.

#### 문제 2-5: `project_tags` 없이 `archive_items.tags TEXT[]`
태그를 TEXT 배열로 저장하면 태그 기반 검색이 느리고,
태그 목록을 자동완성하거나 통계를 내기 어렵다.
태그는 정규화된 별도 테이블로 관리해야 한다.

---

### 검토 3. 향후 AI 영상/이미지/PPT/SNS/챗봇 확장 시 문제

| 콘텐츠 유형 | 현재 설계로 표현 불가한 것 |
|------------|--------------------------|
| AI 영상 | 해상도, 프레임레이트, 클립 수, 자막 포함 여부, 배경음악 포함 여부 |
| AI 이미지 | 해상도(px), DPI, 색상 모드(RGB/CMYK), 투명 배경 여부, AI 스타일 |
| AI PPT | 슬라이드 수, 테마, 화면 비율(16:9/4:3), 애니메이션 포함 여부 |
| AI SNS | 플랫폼 (인스타/유튜브/틱톡), 콘텐츠 포맷 (릴스/피드/스토리), 파일 세트 |
| AI 챗봇 | 챗봇 유형 (FAQ/시나리오형), 인텐트 수, 언어, 학습 데이터 포맷 |

**핵심 문제**: `version_files`에 콘텐츠 유형별 메타데이터가 `duration_seconds` 하나뿐이다.
해결책: `file_metadata JSONB` 컬럼으로 교체 — 각 유형별 메타데이터를 JSON으로 저장.

**SNS 번들 문제**: SNS 콘텐츠는 파일 하나가 아니라 "세트"이다.
플랫폼별 × 포맷별 파일 묶음이 하나의 납품 단위가 되어야 한다.
현재 `version_files`는 단순 파일 목록이라 이 그룹핑을 표현할 수 없다.

---

### 검토 4. 불필요하게 복잡한 부분

#### 4-1: `archive_items` 별도 테이블 → 제거
이유: 위 정규화 검토 2-1에서 설명. `projects`의 status 필터로 충분.

#### 4-2: 프로젝트 상세 5개 탭 분리 → 통합 필요
고객 관점에서 "결과물 확인 → 피드백 → 승인"은 하나의 연속된 흐름이다.
Overview / Versions / Revisions / Comments / Downloads를 5개 탭으로 쪼개면
고객은 매번 탭을 이동해야 한다.
단일 스크롤 뷰 + 고정 사이드바 상태 패널이 더 적합하다.

#### 4-3: `revision_requests`와 `project_comments` 역할 중복
수정 요청을 별도 테이블로 분리한 것은 좋으나,
실제로 수정 요청은 "특정 버전에 대한 구조화된 코멘트"이다.
두 테이블 모두 project_id, author, body를 가진다.
수정 요청을 `project_comments`에 `comment_type = REVISION_REQUEST`로 통합하거나,
수정 요청은 `revision_requests`로 두되 일반 댓글과 명확히 분리해야 한다.
MVP에서는 `revision_requests`와 `project_comments`를 병행하되,
역할을 명확히 재정의해야 한다:
- `revision_requests`: 공식 수정 요청 (상태 추적, 카운트 포함)
- `project_comments`: 일반 커뮤니케이션 (비공식 질의응답)

---

### 검토 5. 반대로 너무 단순한 부분

#### 5-1: 요금제/플랜 구조 없음 — B2B에서 치명적
현재 `organizations.plan = ENUM` 하나뿐이다.
실제 B2B SaaS에서는:
- 월 요청 가능 건수
- 월 수정 허용 총 횟수
- 파일 용량 한도 (Storage)
- 동시 진행 프로젝트 수 제한
- 납품 기한 SLA 보장 수준
이 모두 플랜별로 달라야 한다.
`plans` 테이블과 `organization_subscriptions` 테이블이 반드시 필요하다.

#### 5-2: SLA / 납품 기한 추적 구조 없음
`projects.deadline`이 있지만 이것은 고객의 "희망일"이다.
실제로 필요한 것:
- `estimated_delivery_date`: 운영팀이 약속하는 납품 예정일
- 마감 D-1, D-0 경보
- 납품 지연 이력
- SLA 준수율 통계

#### 5-3: 알림 설정(Preference) 테이블 없음
`notifications` 테이블은 있지만 사용자가 어떤 알림을 받을지 설정하는 테이블이 없다.
"수정 요청 알림만 이메일로, 나머지는 인앱"과 같은 설정이 불가능하다.

#### 5-4: 지원 티켓 시스템이 화면만 있고 DB 없음
`/support` 화면이 있지만 `support_tickets` 테이블이 ERD에 없다.

#### 5-5: 요청서 임시 저장(Draft) 기능 없음
고객이 요청서를 작성하다 이탈하면 모두 날아간다.
B2B 고객은 요청서 작성에 시간이 걸린다.
`projects.status = DRAFT` 상태가 반드시 있어야 한다.

#### 5-6: 재사용/복사 요청 기능 없음
이전 납품 콘텐츠와 유사한 새 요청을 할 때 처음부터 다시 써야 한다.
"이 요청 복사해서 새로 만들기" 기능이 필요하다.

#### 5-7: 납품 만족도(CSAT) 없음
납품 후 고객 만족도를 수집하는 구조가 없다.
B2B에서 이 데이터는 서비스 품질 개선의 핵심이다.

---

### 검토 6. B2B SaaS 운영을 위해 부족한 기능

| 부족 기능 | 중요도 | 설명 |
|-----------|--------|------|
| 구독/요금제 관리 | 최상 | 플랜별 제한, 갱신일, 결제 상태 |
| SLA 모니터링 | 상 | 납품 기한 준수율, 경보 |
| 요청서 Draft 저장 | 상 | 작성 중 이탈 시 보존 |
| 납품 만족도(CSAT) | 상 | 납품 후 별점 + 코멘트 |
| 지원 티켓 시스템 | 중 | 운영팀과의 공식 문의 채널 |
| 요청 템플릿 저장 | 중 | 자주 쓰는 요청 폼 재사용 |
| 벌크 다운로드 | 중 | 여러 파일을 ZIP으로 한 번에 |
| 계정 Manager 배정 | 중 | 고객사별 전담 매니저 지정 |
| 워크로드 뷰 | 중 | 매니저별 진행 건수 현황 |
| 마감 캘린더 | 중 | 이번 주/월 납품 예정 캘린더 뷰 |

---

### 검토 7. 관리자가 실제 운영할 때 불편한 부분

**7-1: 우선순위(Urgent) 건 전용 뷰 없음**
긴급 건이 목록에 섞여 있어 놓칠 수 있다.
상단 고정 "긴급 처리 필요" 섹션이 필요하다.

**7-2: 담당자 배정 시 워크로드 표시 없음**
A 매니저에게 10건이 있고, B 매니저에게 2건이 있어도
배정 화면에서는 이를 알 수 없다.
배정 드롭다운에 "현재 담당 N건" 표시가 필요하다.

**7-3: 납품 기한 캘린더 없음**
"이번 주 납품해야 할 건이 몇 개인가?" 를 한눈에 볼 수 없다.

**7-4: 결과물 업로드 후 내부 품질 체크리스트 없음**
매니저마다 결과물 품질 기준이 다를 수 있다.
콘텐츠 유형별 내부 검토 체크리스트가 있어야 한다.

**7-5: 고객사별 계정 담당 Manager(AM) 개념 없음**
특정 고객사는 특정 매니저가 전담해야 하는 경우가 있다.
현재 설계는 프로젝트 단위 배정만 있고, 고객사 단위 전담 배정이 없다.

**7-6: 일괄 처리(Bulk Action) 없음**
여러 프로젝트를 동시에 상태 변경하거나 담당자를 일괄 배정할 수 없다.

---

### 검토 8. 고객이 사용할 때 불편한 부분

**8-1: 요청서 중간 저장 불가**
긴 요청서를 작성하다 이탈하면 모두 사라진다.

**8-2: 현재 진행 현황이 불명확**
"제작 중" 상태가 언제까지인지 예상 납품일을 볼 수 없다.
고객은 "언제쯤 됩니까?" 를 매번 문의해야 한다.

**8-3: 버전 비교 불가**
v1과 v2를 나란히 비교해서 어느 부분이 바뀌었는지 알 수 없다.

**8-4: 수정 요청 가능 횟수를 실시간으로 알 수 없음**
"수정 2회 중 1회 사용"이라는 표시가 없으면 고객이 수정 가능 횟수를 모른다.

**8-5: 이전 요청 재사용 불가**
유사한 새 요청을 할 때 처음부터 다시 입력해야 한다.

**8-6: 다중 파일 일괄 다운로드 없음**
여러 납품 파일을 하나씩 다운받아야 한다.

**8-7: 납품 완료 후 만족도 표현 방법 없음**
만족했는지, 불만족했는지 피드백을 남길 수 없다.

---

### 검토 9. 권한 구조의 문제점

**9-1: Manager가 Client 권한을 상속받는 구조가 잘못됨**
Manager(운영팀)는 Client(고객 조직 구성원)와 완전히 다른 주체다.
Manager가 Client 권한을 포함한다는 것은 운영팀이 고객 역할도 할 수 있다는 의미가 되어
데이터 격리 원칙에 위배된다.
역할 상속 방향을 끊고, 역할을 두 그룹으로 나눠야 한다:
- **고객 그룹**: org_owner / org_member / org_viewer
- **내부 운영 그룹**: super_admin / admin / manager

**9-2: `profiles.role`(전역) vs `organization_members.role`(조직별) 혼재**
권한 체크 시 어느 것을 기준으로 해야 하는지 불명확하다.
전역 역할이 조직별 역할을 오버라이드하는지 여부가 정의되어 있지 않다.
**수정**: 내부 운영팀(staff)은 `profiles.staff_role`로,
고객 조직 내 역할은 `organization_members.org_role`로 완전 분리.

**9-3: 조직 내 다단계 승인 구조 없음**
대기업 고객의 경우 팀원이 요청 → 팀장이 내부 승인 → 최종 납품의 흐름이 필요하다.
현재는 Client 모두가 승인 버튼을 누를 수 있다.
최소한 `org_role = owner`만 최종 승인 가능하도록 해야 한다.

**9-4: 콘텐츠 유형별 Manager 전문 분야 지정 없음**
음악 전담 매니저, 영상 전담 매니저를 구분할 수 없다.

---

### 검토 10. 프로젝트 Workflow의 문제점

**10-1: DRAFT 상태 누락**
고객이 요청서를 작성 중일 때 상태가 없다.
`DRAFT` → `REQUESTED`로 제출하는 구조가 필요하다.

**10-2: ON_HOLD와 "추가 정보 요청" 구분 없음**
`ON_HOLD`가 두 가지 상황을 혼용한다:
- 운영팀 내부 사정으로 작업 중단 (운영팀 귀책)
- 고객에게 추가 정보 요청 대기 중 (고객 액션 필요)
이 두 상황은 완전히 다른 의미다.
`PENDING_INFO` 상태를 별도로 추가해야 한다.

**10-3: APPROVED → DELIVERED 자동화 여부 불명확**
고객이 승인하면 자동으로 DELIVERED가 되는가, 운영팀이 수동으로 처리하는가?
실제로는 승인 후 최종 파일 패키징(워터마크 제거, 포맷 변환 등)이 필요할 수 있으므로
APPROVED와 DELIVERED 사이를 명확히 정의해야 한다.
승인 즉시 자동 납품이라면 APPROVED와 DELIVERED를 하나로 통합해도 된다.

**10-4: DELIVERED → ARCHIVED 자동화 여부 불명확**
납품 완료 후 아카이브 등록이 자동인지 수동인지 규칙이 없다.
MVP에서는 DELIVERED 즉시 자동 ARCHIVED로 처리하는 것이 간단하다.

**10-5: 프로젝트 취소 시 비즈니스 규칙 없음**
어떤 상태에서 누가 취소할 수 있는가?
취소 시 이미 작업된 비용 처리는?
이 규칙이 없으면 실제 운영 시 분쟁 발생 가능성이 있다.

**10-6: 수정 요청 횟수 초과 시 Workflow 없음**
수정 횟수를 초과하면 어떻게 되는가?
- 추가 요금 청구 안내?
- 새 프로젝트로 생성?
- 운영팀 승인 후 예외 처리?
이 로직이 없다.

---

### 검토 11. ERD 개선사항 요약

| 번호 | 개선 내용 | 이유 |
|------|-----------|------|
| ERD-01 | `archive_items` 테이블 제거 | projects와 중복, 정규화 필요 |
| ERD-02 | `projects`에 `final_version_id`, `estimated_delivery_date`, `draft_saved_at` 추가 | 필수 운영 컬럼 누락 |
| ERD-03 | `projects.status`에 `DRAFT`, `PENDING_INFO` 추가 | Workflow 엣지 케이스 처리 |
| ERD-04 | `projects.internal_note` 제거 | project_comments.is_internal로 통합 |
| ERD-05 | `version_files.duration_seconds` → `file_metadata JSONB` | 콘텐츠 유형별 메타데이터 확장성 |
| ERD-06 | `revision_attachments` 테이블 신규 추가 | revision_requests.attachments TEXT[] 정규화 |
| ERD-07 | `project_tags` + `tags` 테이블 신규 추가 | 태그 정규화, 전체 태그 목록 관리 |
| ERD-08 | `plans` 테이블 신규 추가 | 요금제 정의 |
| ERD-09 | `organization_subscriptions` 테이블 신규 추가 | 조직별 구독 현황 |
| ERD-10 | `profiles.role` → `profiles.staff_role` 분리 | 내부 운영팀 전용 역할 |
| ERD-11 | `organization_members.role` → `org_role` 명확화 | 고객 조직 내 역할 분리 |
| ERD-12 | `notification_preferences` 테이블 신규 추가 | 사용자별 알림 설정 |
| ERD-13 | `support_tickets` 테이블 신규 추가 | 지원 티켓 DB화 |
| ERD-14 | `content_type_skills` 테이블 신규 추가 | 매니저별 담당 콘텐츠 유형 |
| ERD-15 | `project_csat` 테이블 신규 추가 | 납품 만족도 |
| ERD-16 | `request_templates` 테이블 신규 추가 | 요청 템플릿 저장 |
| ERD-17 | `organizations`에 `account_manager_id` FK 추가 | 고객사 전담 매니저 |
| ERD-18 | `file_delivery_tokens` 테이블 신규 추가 | 파일 다운로드 Signed Token 관리 |

---

### 검토 12. MVP에서 제외해야 할 기능

| 제외 기능 | 이유 |
|-----------|------|
| 운영 통계 리포트 상세 화면 | 기본 수치만 대시보드에 노출, 상세는 Phase 2 |
| 감사 로그 관리 화면 | DB에만 기록하고 화면은 Phase 2 |
| 지원 티켓 시스템 화면 | MVP에서는 댓글로 문의 처리, 시스템은 Phase 2 |
| 요청 템플릿 저장/재사용 | 있으면 좋지만 MVP 코어가 아님 |
| 벌크 다운로드 (ZIP) | 단건 다운로드로 MVP 운영 가능 |
| 요금제/구독 관리 화면 | 운영팀이 수동으로 플랜 변경 가능 |
| 알림 이메일 템플릿 편집 | 기본 템플릿으로 고정 |
| 칸반 보드 뷰 | 목록 뷰 + 필터로 충분 |
| 마감 캘린더 뷰 | 목록의 마감일 정렬로 대체 |
| CSAT 수집 | 납품 후 수동 피드백으로 대체 |
| SNS/PPT/영상/이미지 콘텐츠 유형 | Phase 2로 명확히 분리 |
| 조직 커스텀 브랜딩 | Phase 3 |

---

### 검토 13. 반드시 MVP에 포함해야 하는 기능

| 필수 기능 | 이유 |
|-----------|------|
| DRAFT 상태 + 요청서 임시 저장 | 없으면 고객 이탈률 급증 |
| 납품 예정일 (estimated_delivery_date) 표시 | 고객이 가장 많이 문의하는 것 |
| 수정 가능 횟수 실시간 표시 | "몇 번 더 수정 가능한지" 고객이 항상 궁금해함 |
| 인앱 알림 + 이메일 알림 (핵심 이벤트) | 고객이 플랫폼에 재방문하는 유일한 이유 |
| 파일 다운로드 Signed URL (만료 처리) | 보안상 반드시 필요, 무제한 공개 URL은 위험 |
| 담당자 배정 시 워크로드 표시 | 운영 효율의 기본 |
| 매니저 전담 콘텐츠 유형 설정 | Phase 1부터 음악/음성/스크립트 전담 구분 필요 |
| 기본 플랜 정의 및 조직 플랜 할당 | 수정 횟수 제한, 파일 용량 제한 적용을 위해 필수 |
| PENDING_INFO 상태 | 고객 추가 정보 요청 상황을 ON_HOLD와 구분 필수 |
| 프로젝트 취소 정책 명확화 | 운영 분쟁 방지 |

---

### 검토 14. Phase 2에서 구현해야 하는 기능

- AI 영상, AI 이미지 콘텐츠 유형 추가
- 납품 만족도(CSAT) 수집 및 통계
- 지원 티켓 시스템 (화면 + DB)
- 감사 로그 조회 화면
- 운영 통계 리포트 상세 (기간별, 조직별, 콘텐츠 유형별)
- 벌크 다운로드 (ZIP 패키징)
- 요청 템플릿 저장 / 재사용
- 구독 / 플랜 관리 화면 (Admin)
- 담당자 워크로드 뷰 (Admin)
- 마감 캘린더 뷰
- 버전 비교 뷰 (v1 vs v2 나란히)
- 알림 설정(Preference) 화면

---

### 검토 15. Phase 3에서 구현해야 하는 기능

- AI PPT, AI 제안서, AI SNS 콘텐츠 유형
- 조직별 커스텀 브랜딩 (로고, 색상 테마)
- Webhook 발송 설정 (고객사 시스템 연동)
- 계약 / 인보이스 관리
- SLA 자동 모니터링 및 경보 시스템
- 멀티 언어 지원 (한국어/영어)
- 고급 아카이브 (전문 검색, 태그 클라우드, 메타데이터 필터)
- 요청 초안 → 고객사 내부 승인 후 제출 (다단계 결재)
- SNS 콘텐츠 번들 납품 구조 (플랫폼별 세트)
- 알림 이메일 템플릿 관리자 편집 기능

---

### 검토 16. 종합 평가 및 V2 방향

**V1에서 잘된 것 (유지)**
- 서비스 목적과 방향성이 명확하다
- IA 기본 구조 (Public / Client / Admin 분리)는 올바르다
- 콘텐츠 유형의 플러그인형 스키마 아이디어는 좋다
- 상태 정의와 색상 시스템은 완성도가 높다
- Feature 기반 폴더 구조는 적절하다

**V2에서 바꾸는 것**
- 권한 구조 완전 재설계 (내부 운영팀 / 고객 조직 완전 분리)
- DB 정규화 (archive_items 제거, 파일 메타데이터 확장)
- Workflow 상태 추가 (DRAFT, PENDING_INFO)
- B2B 필수 요소 추가 (Plans, Subscriptions, CSAT, SLA)
- MVP / Phase 재정의 (불필요한 것 제거, 필수 누락 복원)
- 화면 구조 개선 (탭 과분리 → 통합 스크롤)

---

---

## PART 1 — Version 2 설계

---

## 1. 서비스 전체 구조 (V2)

### 1-1. 서비스 목적 (유지)

BAIKAL AI Content Studio는 **기업·공공기관·연구소·복지기관**이
AI 콘텐츠를 **요청 → 제작 → 검토 → 수정 → 납품 → 보관**의
전 주기로 관리하는 **운영형 B2B AI 콘텐츠 납품 플랫폼**이다.

### 1-2. 핵심 기능 (V2 개선)

| 구분 | 설명 | V1 대비 변경 |
|------|------|-------------|
| 콘텐츠 요청 (Draft 포함) | 요청서 임시 저장 → 완성 후 제출 | Draft 상태 추가 |
| 프로젝트 전 주기 관리 | DRAFT → REQUESTED → 납품 → 보관 | 상태 2개 추가 |
| 플랜 기반 서비스 제한 | 조직별 플랜에 따른 요청 건수·수정 횟수 제한 | 신규 |
| SLA 추적 | 납품 예정일 설정·표시·경보 | 신규 |
| 납품 만족도(CSAT) | 납품 후 별점 + 코멘트 수집 | 신규 (Phase 2) |
| 담당자 워크로드 관리 | 매니저별 현재 담당 건수 표시 | 신규 |
| 아카이브 | projects.status = ARCHIVED 기반 통합 | 별도 테이블 제거 |
| 지원 티켓 | 공식 문의 채널 | Phase 2 |

### 1-3. 확장 전략 (V2 개선)

```
Phase 1 (MVP)  : AI 음악 / AI 음성 / AI 스크립트
                 핵심 플로우 완성 (Draft → 납품 → 보관)
                 플랜 기반 제한 적용
                 SLA 기본 추적

Phase 2        : AI 영상 / AI 이미지
                 CSAT / 지원 티켓 / 구독 관리 화면
                 통계 리포트 / 워크로드 뷰

Phase 3        : AI PPT / AI 제안서 / AI SNS 콘텐츠
                 계약·인보이스 / Webhook·API
                 커스텀 브랜딩 / SLA 자동 경보

Phase 4        : AI 챗봇 콘텐츠
                 멀티모달 번들 요청 (음악+영상 패키지)
                 엔터프라이즈 SSO / 화이트 레이블
```

---

## 2. Information Architecture (V2)

### 2-1. Public (비로그인) — 변경 없음

```
/ (랜딩 페이지)
├── /about
├── /services
├── /pricing
├── /contact
├── /login
├── /signup
├── /forgot-password
└── /reset-password
```

### 2-2. Client (고객 영역) — V2 개선

```
/dashboard                              메인 대시보드
├── /projects                           프로젝트 목록 (전체 상태 필터)
│   ├── /projects/new                   새 콘텐츠 요청 (Draft 자동 저장)
│   ├── /projects/drafts                임시 저장 목록
│   └── /projects/:id                  프로젝트 상세 (통합 단일 뷰)
│       ├── ?tab=overview               요청 내용 + 상태 + 타임라인
│       ├── ?tab=deliverables           결과물 + 버전 + 미리보기 + 승인
│       ├── ?tab=communication          수정요청 + 댓글 통합
│       └── ?tab=files                  납품 파일 다운로드
├── /archive                            납품 완료 아카이브
│   └── /archive/:id                    아카이브 상세
├── /team                               조직 멤버 관리
│   └── /team/invite                    멤버 초대
├── /notifications                      알림 목록
├── /settings                           계정 설정
│   ├── /settings/profile               프로필
│   ├── /settings/notifications         알림 설정
│   └── /settings/security              보안 (비밀번호 변경)
└── /support                            문의 (댓글 기반 MVP, 티켓 Phase 2)
```

### 2-3. Admin / Manager (운영자 영역) — V2 개선

```
/admin
├── /admin/dashboard                    운영 대시보드
│   ├── ?view=overview                  전체 현황 요약
│   ├── ?view=urgent                    긴급 / 마감 임박 건
│   └── ?view=workload                  담당자별 워크로드 (Phase 2)
│
├── /admin/projects                     전체 프로젝트 목록
│   ├── ?status=pending_assign          배정 대기 건 필터
│   ├── ?status=overdue                 마감 초과 건 필터
│   └── /admin/projects/:id            프로젝트 운영 상세
│       ├── ?tab=brief                  고객 요청서 확인
│       ├── ?tab=work                   담당 배정 + 작업 + 업로드
│       ├── ?tab=communication          고객 ↔ 운영팀 커뮤니케이션
│       └── ?tab=history                상태 변경 이력 + 감사
│
├── /admin/clients                      고객 조직 목록
│   └── /admin/clients/:id             고객 상세
│       ├── ?tab=info                   조직 정보 + 플랜 + 전담 매니저
│       ├── ?tab=members                멤버 목록
│       └── ?tab=projects               조직 소속 프로젝트 이력
│
├── /admin/archive                      전체 아카이브
├── /admin/content-types                콘텐츠 유형 관리
├── /admin/team                         운영팀 계정 관리
│   └── /admin/team/:id                매니저 상세 + 전문 분야 설정
├── /admin/plans                        요금제 관리 (Phase 2 화면, MVP DB만)
├── /admin/reports                      통계 리포트 (Phase 2)
├── /admin/settings                     플랫폼 전역 설정
└── /admin/audit-logs                   감사 로그 (Phase 2)
```

---

## 3. 사용자 권한 설계 (V2 — 전면 재설계)

### 3-1. 역할 그룹 분리 원칙

**V1의 핵심 문제**: Manager가 Client 권한을 상속받아 내부/외부 경계가 모호했다.
**V2 원칙**: 내부 운영팀(Staff)과 고객 조직(Client Org)의 역할을 완전히 분리한다.

```
[내부 운영팀 Staff]          [고객 조직 Client Org]
─────────────────          ─────────────────────
Super Admin                 Org Owner
    │                           │
Administrator               Org Member
    │                           │
Manager                     Org Viewer
```

두 그룹은 **완전히 별개의 역할 체계**를 가진다.
Staff는 어떤 조직에도 소속되지 않고 플랫폼 전체를 운영한다.
Client Org 구성원은 자신의 조직 데이터에만 접근한다.

### 3-2. Staff 역할 (내부 운영팀)

#### Manager (운영 담당자)
- 배정된 프로젝트 조회 및 작업
- 결과물 버전 업로드
- 내부 코멘트 작성 (고객 미노출)
- 프로젝트 상태 변경 (IN_REVIEW, IN_PROGRESS, PENDING_INFO, ON_HOLD, REVIEW)
- 납품 처리 (DELIVERED)
- 고객 커뮤니케이션 스레드 참여
- 담당 콘텐츠 유형 범위 내에서 활동

#### Administrator (운영 관리자)
- Manager 권한 전체
- 프로젝트 담당자 배정 / 재배정
- 프로젝트 강제 상태 변경 (모든 상태)
- 프로젝트 취소 처리 (CANCELLED)
- 고객 조직 생성 / 수정 / 비활성화
- 운영팀(Manager) 계정 생성 및 전문 분야 설정
- 콘텐츠 유형 관리 (활성화/비활성화)
- 기본 리포트 조회

#### Super Admin (시스템 최고 관리자)
- Administrator 권한 전체
- Administrator 계정 생성 / 해제
- 요금제(Plans) 생성 / 수정
- 조직 구독 플랜 변경
- 플랫폼 전역 설정 변경
- 감사 로그 전체 조회
- 데이터 보관 정책 설정

### 3-3. Client Org 역할 (고객 조직 구성원)

#### Org Owner (조직 소유자)
- 조직 내 모든 프로젝트 조회
- 콘텐츠 요청 생성 (Draft 포함)
- 결과물 검토 및 **최종 승인** (Approval 권한은 Owner만)
- 수정 요청 작성
- 파일 다운로드
- 팀 멤버 초대 및 역할 변경
- 조직 설정 변경

#### Org Member (조직 구성원)
- 조직 내 모든 프로젝트 조회
- 콘텐츠 요청 생성 (Draft 포함)
- 자신이 요청한 프로젝트에 수정 요청 작성
- 댓글 작성
- 파일 다운로드 (납품 완료 건)
- 최종 승인 불가 (Owner만 가능)

#### Org Viewer (조회 전용)
- 조직 내 프로젝트 조회 (읽기 전용)
- 파일 다운로드 (납품 완료 건)
- 댓글 읽기 가능, 작성 불가
- 요청 생성 불가

### 3-4. 권한 매트릭스 (V2)

| 기능 | Org Viewer | Org Member | Org Owner | Manager | Admin | Super Admin |
|------|:----------:|:----------:|:---------:|:-------:|:-----:|:-----------:|
| 프로젝트 조회 (자기 조직) | ✓ | ✓ | ✓ | — | ✓ | ✓ |
| 전체 프로젝트 조회 | — | — | — | ✓* | ✓ | ✓ |
| 요청 생성 (Draft) | — | ✓ | ✓ | — | ✓ | ✓ |
| 요청 제출 | — | ✓ | ✓ | — | ✓ | ✓ |
| 수정 요청 작성 | — | ✓** | ✓ | — | ✓ | ✓ |
| 최종 승인 | — | — | ✓ | — | ✓ | ✓ |
| 파일 다운로드 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 담당자 배정 | — | — | — | — | ✓ | ✓ |
| 결과물 업로드 | — | — | — | ✓ | ✓ | ✓ |
| 상태 변경 (운영) | — | — | — | ✓*** | ✓ | ✓ |
| 납품 처리 | — | — | — | ✓ | ✓ | ✓ |
| 고객 조직 관리 | — | — | — | — | ✓ | ✓ |
| 운영팀 관리 | — | — | — | — | ✓ | ✓ |
| 플랜 관리 | — | — | — | — | — | ✓ |
| 전역 설정 | — | — | — | — | — | ✓ |

*Manager는 배정된 프로젝트만 + 미배정 프로젝트 목록(픽업 가능)
**Org Member는 자신이 요청한 프로젝트에만
***Manager는 업무 상태만 (APPROVED/CANCELLED 불가)

---

## 4. 업무 프로세스 Workflow (V2 — 개선)

### 4-1. 전체 상태 흐름 (V2)

```
[고객]                        [운영팀]                      [시스템]
  │                              │                              │
  ▼                              │                              │
요청서 작성 시작                   │                   ─────────▶ DRAFT 생성
(자동 저장)                       │                              │
  │                              │                              │
  ▼                              │                              │
요청 제출                         │                   ─────────▶ REQUESTED
  │                              │                              │
  │                              ▼                              │
  │                        요청 접수 / 검토                     │
  │                        담당자 배정                          │
  │                              │                   ─────────▶ IN_REVIEW
  │                              │                  (납품예정일 설정)
  │                              │                              │
  │                        [추가 정보 필요?]                    │
  │                              │                              │
  │ ◀── 추가 정보 요청 ──────────┤           ─────────────────▶ PENDING_INFO
  │ ──── 정보 제공 ─────────────▶│                              │
  │                              │                   ─────────▶ IN_REVIEW (복귀)
  │                              │                              │
  │                              ▼                              │
  │                        AI 생성 착수                         │
  │                              │                   ─────────▶ IN_PROGRESS
  │                              │                              │
  │                       [내부 품질 미달]                      │
  │                              │─── 재생성 ──────────────────┘
  │                              │
  │                       [내부 품질 통과]
  │                              ▼
  │                        결과물 업로드               ─────────▶ UNDER_REVIEW
  │                        (버전 vN 등록)             (고객 알림 발송)
  ▼                              │
결과물 미리보기                    │
  │                              │
  ├─ 수정 요청 ─────────────────▶│              ─────────────▶ REVISION_REQUESTED
  │                              ▼                              │
  │                        수정 작업 착수              ─────────▶ IN_PROGRESS
  │                              │
  │                        새 버전 업로드              ─────────▶ UNDER_REVIEW (반복)
  │                              │
  ├─ 최종 승인 ─────────────────▶│              ─────────────▶ APPROVED
  │                              ▼                              │
  │                        납품 처리                   ─────────▶ DELIVERED
  ▼                                                    ─────────▶ ARCHIVED (자동)
다운로드 + 만족도 평가 (Phase 2)
```

### 4-2. 상태 전이 규칙 (V2 — 12개 상태)

```
DRAFT
  └─▶ REQUESTED        (고객이 제출 시)
        └─▶ IN_REVIEW        (운영팀 접수, 담당자 배정, 납품예정일 설정 시)
              ├─▶ PENDING_INFO    (고객 추가 정보 요청 시)
              │     └─▶ IN_REVIEW      (고객 정보 제공 시, 자동 복귀)
              ├─▶ ON_HOLD        (운영팀 내부 사정으로 작업 중단)
              │     └─▶ IN_REVIEW      (재개 시)
              └─▶ IN_PROGRESS    (AI 생성 착수 시)
                    └─▶ UNDER_REVIEW   (결과물 업로드 완료 시)
                          ├─▶ REVISION_REQUESTED  (고객 수정 요청 시)
                          │     └─▶ IN_PROGRESS    (재작업 착수 시)
                          └─▶ APPROVED             (고객 최종 승인 시)
                                └─▶ DELIVERED      (납품 처리 완료 시)
                                      └─▶ ARCHIVED (자동, 즉시)

CANCELLED: IN_REVIEW, IN_PROGRESS, UNDER_REVIEW, REVISION_REQUESTED 상태에서
           Admin이 처리 가능. 고객은 DRAFT, REQUESTED에서만 직접 취소 가능.
```

### 4-3. 상태 비즈니스 규칙 (신규)

```
PENDING_INFO:
  - 고객이 추가 정보를 제출하면 자동으로 IN_REVIEW 복귀
  - 7영업일 내 고객 응답 없으면 ON_HOLD로 전환 (알림 발송)

수정 횟수 초과 시:
  - 수정 요청 버튼 비활성화 + 안내 메시지 표시
  - "추가 수정은 새 프로젝트로 요청하거나 운영팀에 문의"

DELIVERED → ARCHIVED:
  - 납품 처리 완료 즉시 자동으로 ARCHIVED
  - 별도 수동 처리 불필요

CANCELLED 취소 정책:
  - DRAFT / REQUESTED: 고객 또는 Admin이 취소 가능
  - IN_REVIEW 이후: Admin만 취소 가능 (이미 운영 리소스 투입됨)
  - DELIVERED / ARCHIVED: 취소 불가
```

---

## 5. 프로젝트 상태 정의 (V2 — 12개)

| 상태 코드 | 상태명 (KR) | 배지 색상 | 액션 주체 | 설명 |
|-----------|------------|-----------|----------|------|
| `DRAFT` | 작성 중 | 회색 (Gray-400) | 고객 | 요청서 작성 중, 미제출 |
| `REQUESTED` | 요청됨 | 회색 (Gray-600) | 시스템 | 제출 완료, 운영팀 접수 대기 |
| `IN_REVIEW` | 검토 중 | 파란색 (Blue) | 운영팀 | 요청 검토 + 담당자 배정 + 기획 |
| `PENDING_INFO` | 정보 요청 중 | 노란색 (Yellow) | 고객 | 운영팀이 추가 정보 요청 / 고객 응답 대기 |
| `ON_HOLD` | 보류 중 | 주황색 (Amber) | 운영팀 | 운영팀 내부 사정으로 일시 중단 |
| `IN_PROGRESS` | 제작 중 | 파란색 (Indigo) | 운영팀 | AI 생성 + 편집 작업 진행 중 |
| `UNDER_REVIEW` | 결과물 검토 중 | 보라색 (Purple) | 고객 | 결과물 업로드 완료, 고객 확인 대기 |
| `REVISION_REQUESTED` | 수정 요청됨 | 주황색 (Orange) | 운영팀 | 고객 수정 요청 접수, 재작업 예정 |
| `APPROVED` | 승인됨 | 초록색 (Green) | 운영팀 | 고객 최종 승인 완료, 납품 처리 대기 |
| `DELIVERED` | 납품 완료 | 초록색 (Teal) | 시스템 | 납품 처리 완료 |
| `ARCHIVED` | 보관됨 | 슬레이트 (Slate) | 시스템 | 자동 아카이브 등록 완료 |
| `CANCELLED` | 취소됨 | 빨간색 (Red) | Admin/고객 | 취소 처리됨 |

### 5-1. 고객 액션 필요 상태 (알림 발송)

```
PENDING_INFO     → 고객이 추가 정보를 제공해야 함 (Yellow 배지 강조)
UNDER_REVIEW     → 고객이 결과물을 확인하고 승인 or 수정 요청해야 함 (Purple 배지 강조)
```

---

## 6. 콘텐츠 유형 정의 (V2 — 구조 개선)

### 6-1. 콘텐츠 유형 공통 구조 (V2)

```
ContentType {
  id                  : 슬러그 (ai-music, ai-voice ...)
  name                : 표시 이름
  description         : 설명
  icon                : 아이콘 식별자
  status              : active / coming_soon / disabled
  request_schema      : JSONB — JSON Schema Draft-7 표준 기반 폼 정의
  output_formats      : TEXT[] — 지원 출력 포맷
  file_metadata_schema: JSONB — 파일별 메타데이터 스키마 정의 (신규)
  default_max_revisions : INTEGER
  estimated_turnaround_days : INTEGER
  sort_order          : INTEGER
  created_at / updated_at
}
```

**신규 추가: `file_metadata_schema`**
각 콘텐츠 유형의 파일 메타데이터 구조를 정의한다.
- AI 음악: `{ "duration_seconds": "integer", "bpm": "integer", "key": "string" }`
- AI 영상: `{ "duration_seconds": "integer", "resolution": "string", "fps": "integer" }`
- AI 이미지: `{ "width_px": "integer", "height_px": "integer", "dpi": "integer", "color_mode": "string" }`
- AI PPT: `{ "slide_count": "integer", "aspect_ratio": "string", "theme": "string" }`

### 6-2. MVP 구현 대상 (Phase 1) — 변경 없음

#### AI 음악 (ai-music)

| 항목 | 내용 |
|------|------|
| 요청 폼 필드 | 용도, 분위기, 장르, BPM 범위, 길이(초), 보컬 유무, 레퍼런스 URL |
| 파일 메타데이터 | duration_seconds, bpm, key, tempo |
| 출력 포맷 | WAV, MP3, FLAC |
| 기본 납품 소요일 | 3-5 영업일 |
| 기본 수정 허용 | 2회 |

#### AI 음성 (ai-voice)

| 항목 | 내용 |
|------|------|
| 요청 폼 필드 | 용도, 스크립트 (직접 입력 or 파일), 성별, 나이대, 톤, 언어, 속도, 감정 |
| 파일 메타데이터 | duration_seconds, language, voice_gender, voice_age |
| 출력 포맷 | WAV, MP3 |
| 기본 납품 소요일 | 2-3 영업일 |
| 기본 수정 허용 | 2회 |

#### AI 스크립트 (ai-script)

| 항목 | 내용 |
|------|------|
| 요청 폼 필드 | 용도, 목적, 대상 청중, 분량, 톤 앤 매너, 키워드, 참고 자료 첨부 |
| 파일 메타데이터 | word_count, page_count, language |
| 출력 포맷 | PDF, DOCX, TXT |
| 기본 납품 소요일 | 1-2 영업일 |
| 기본 수정 허용 | 3회 |

### 6-3. 향후 확장 콘텐츠 유형

| 유형 ID | 이름 | Phase | 주요 신규 메타데이터 |
|---------|------|-------|---------------------|
| `ai-video` | AI 영상 | Phase 2 | duration, resolution, fps, codec |
| `ai-image` | AI 이미지 | Phase 2 | width_px, height_px, dpi, color_mode |
| `ai-ppt` | AI PPT | Phase 3 | slide_count, aspect_ratio, theme |
| `ai-proposal` | AI 제안서 | Phase 3 | page_count, language, word_count |
| `ai-sns` | AI SNS 콘텐츠 | Phase 3 | platform, format_type, file_set_count |
| `ai-chatbot` | AI 챗봇 콘텐츠 | Phase 4 | intent_count, language, bot_type |

---

## 7. Supabase 데이터베이스 설계 (V2 — 전면 개선)

> SQL은 이 단계에서 작성하지 않는다.

### 7-1. ERD 관계도 (V2)

```
plans ──< organization_subscriptions >── organizations
               │
organizations ──< organization_members >── profiles
     │
     │  (account_manager_id FK)
     │──────────────────────────── profiles (Manager)
     │
     └──< projects
               │
               ├──< project_versions
               │         └──< version_files
               │                   (file_metadata JSONB)
               │
               ├──< revision_requests
               │         └──< revision_attachments
               │
               ├──< project_comments
               │
               ├──< project_status_logs
               │
               ├──< project_tags >── tags
               │
               └──< project_csat   (Phase 2)

projects >── content_types

profiles ──< project_assignments (projects)

content_type_skills >── profiles (Manager)
content_type_skills >── content_types

notification_preferences >── profiles
notifications >── profiles

support_tickets >── organizations (Phase 2)
support_tickets >── profiles

request_templates >── profiles
request_templates >── content_types

file_delivery_tokens >── version_files

audit_logs
```

---

### 7-2. 테이블 상세 정의 (V2)

#### `profiles` (사용자 프로필 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | auth.users.id |
| email | TEXT (unique) | 이메일 |
| full_name | TEXT | 이름 |
| avatar_url | TEXT | 프로필 이미지 |
| staff_role | ENUM (nullable) | super_admin / admin / manager — 내부 운영팀만 값 존재 |
| is_staff | BOOLEAN | 운영팀 여부 (staff_role IS NOT NULL) |
| is_active | BOOLEAN | 계정 활성 여부 |
| phone | TEXT | 연락처 (optional) |
| timezone | TEXT | 시간대 (기본: Asia/Seoul) |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

> 고객 역할(org_role)은 `organization_members.org_role`에만 존재.
> `profiles.staff_role`이 NULL이면 고객 사용자.

---

#### `organizations` (고객 조직 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| name | TEXT | 조직명 |
| slug | TEXT (unique) | URL 식별자 |
| business_type | TEXT | 기업 / 공공기관 / 연구소 / 복지기관 |
| logo_url | TEXT | |
| account_manager_id | UUID (FK, nullable) | → profiles.id (전담 매니저) |
| is_active | BOOLEAN | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `plans` (요금제 정의 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| name | TEXT | 플랜명 (Starter, Professional, Enterprise) |
| slug | TEXT (unique) | starter / professional / enterprise |
| monthly_request_limit | INTEGER | 월 요청 가능 건수 (-1 = 무제한) |
| storage_limit_gb | DECIMAL | 파일 스토리지 한도 (GB) |
| max_concurrent_projects | INTEGER | 동시 진행 프로젝트 수 제한 |
| default_max_revisions | INTEGER | 기본 수정 허용 횟수 |
| sla_delivery_days | INTEGER | SLA 보장 납품 소요일 |
| is_active | BOOLEAN | |
| price_monthly | DECIMAL | 월 요금 (표시용, 실결제는 외부 처리) |
| created_at | TIMESTAMPTZ | |

---

#### `organization_subscriptions` (조직 구독 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| plan_id | UUID (FK) | → plans.id |
| status | ENUM | active / suspended / expired / cancelled |
| started_at | TIMESTAMPTZ | 구독 시작일 |
| expires_at | TIMESTAMPTZ | 구독 만료일 (null = 무기한) |
| current_month_request_count | INTEGER | 이번 달 요청 건수 (월별 리셋) |
| current_storage_used_gb | DECIMAL | 현재 사용 스토리지 |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `organization_members` (조직 멤버 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| profile_id | UUID (FK) | → profiles.id |
| org_role | ENUM | owner / member / viewer |
| invited_by | UUID (FK) | → profiles.id |
| invited_at | TIMESTAMPTZ | |
| joined_at | TIMESTAMPTZ | |
| is_active | BOOLEAN | 멤버 활성 여부 |

Unique: (organization_id, profile_id)

---

#### `content_types` (콘텐츠 유형 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | TEXT (PK) | 슬러그 |
| name | TEXT | |
| description | TEXT | |
| icon | TEXT | |
| status | ENUM | active / coming_soon / disabled |
| request_schema | JSONB | JSON Schema Draft-7 기반 요청 폼 정의 |
| file_metadata_schema | JSONB | 파일별 메타데이터 구조 정의 (신규) |
| output_formats | TEXT[] | |
| default_max_revisions | INTEGER | |
| estimated_turnaround_days | INTEGER | |
| sort_order | INTEGER | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `content_type_skills` (매니저 전문 분야 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| profile_id | UUID (FK) | → profiles.id (Manager) |
| content_type_id | TEXT (FK) | → content_types.id |
| skill_level | ENUM | primary / secondary |
| created_at | TIMESTAMPTZ | |

Unique: (profile_id, content_type_id)

---

#### `projects` (프로젝트 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| requester_id | UUID (FK) | → profiles.id |
| content_type_id | TEXT (FK) | → content_types.id |
| title | TEXT | |
| brief | JSONB | 요청 상세 (content_type 스키마 기반) |
| status | ENUM | draft / requested / in_review / pending_info / on_hold / in_progress / under_review / revision_requested / approved / delivered / archived / cancelled |
| priority | ENUM | low / normal / high / urgent |
| client_deadline | DATE | 고객 희망 납품일 |
| estimated_delivery_date | DATE | 운영팀 약속 납품 예정일 (신규) |
| delivered_at | TIMESTAMPTZ | 실제 납품 완료일 |
| draft_saved_at | TIMESTAMPTZ | 마지막 임시 저장 시각 (신규) |
| revision_count | INTEGER | 현재까지 수정 요청 횟수 |
| max_revisions | INTEGER | 허용 최대 수정 횟수 (플랜 기반) |
| final_version_id | UUID (FK, nullable) | → project_versions.id (신규) |
| cancelled_at | TIMESTAMPTZ | |
| cancelled_by | UUID (FK, nullable) | → profiles.id |
| cancellation_reason | TEXT | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

> `internal_note` 제거 → `project_comments.is_internal = true`로 통합

---

#### `project_assignments` (담당자 배정 — 유지)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| assignee_id | UUID (FK) | → profiles.id |
| assigned_by | UUID (FK) | → profiles.id |
| assigned_at | TIMESTAMPTZ | |
| unassigned_at | TIMESTAMPTZ | |
| is_active | BOOLEAN | |

---

#### `project_versions` (결과물 버전 — 유지)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| version_number | INTEGER | |
| label | TEXT | |
| description | TEXT | |
| uploaded_by | UUID (FK) | → profiles.id |
| is_final | BOOLEAN | |
| created_at | TIMESTAMPTZ | |

---

#### `version_files` (버전별 파일 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| version_id | UUID (FK) | → project_versions.id |
| file_name | TEXT | |
| file_path | TEXT | Supabase Storage 경로 |
| file_size | BIGINT | bytes |
| mime_type | TEXT | |
| file_metadata | JSONB | 콘텐츠 유형별 메타데이터 (신규, duration_seconds 대체) |
| created_at | TIMESTAMPTZ | |

---

#### `file_delivery_tokens` (파일 다운로드 토큰 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| version_file_id | UUID (FK) | → version_files.id |
| token | TEXT (unique) | 서명된 다운로드 토큰 |
| recipient_id | UUID (FK) | → profiles.id |
| expires_at | TIMESTAMPTZ | 만료 시각 |
| downloaded_at | TIMESTAMPTZ | 실제 다운로드 시각 |
| created_at | TIMESTAMPTZ | |

---

#### `revision_requests` (수정 요청 — V2 개선)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| version_id | UUID (FK) | → project_versions.id |
| requested_by | UUID (FK) | → profiles.id |
| revision_number | INTEGER | 이 프로젝트의 몇 번째 수정 요청인지 |
| description | TEXT | 수정 요청 내용 |
| status | ENUM | pending / in_progress / resolved |
| resolved_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | |

---

#### `revision_attachments` (수정 요청 첨부 파일 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| revision_request_id | UUID (FK) | → revision_requests.id |
| file_name | TEXT | |
| file_path | TEXT | |
| file_size | BIGINT | |
| mime_type | TEXT | |
| created_at | TIMESTAMPTZ | |

---

#### `project_comments` (커뮤니케이션 — V2 역할 명확화)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | → projects.id |
| author_id | UUID (FK) | → profiles.id |
| parent_id | UUID (FK, nullable) | → project_comments.id |
| body | TEXT | |
| is_internal | BOOLEAN | 운영팀 내부 코멘트 (고객 미노출) |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |
| deleted_at | TIMESTAMPTZ | Soft delete |

> `revision_requests` = 공식 수정 요청 (상태 추적, 카운트 적용)
> `project_comments` = 일반 커뮤니케이션 (비공식 질의응답, 내부 메모)

---

#### `project_status_logs` (상태 변경 이력 — 유지)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK) | |
| from_status | ENUM | |
| to_status | ENUM | |
| changed_by | UUID (FK) | |
| reason | TEXT | |
| created_at | TIMESTAMPTZ | |

---

#### `tags` (태그 마스터 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| name | TEXT (unique) | 태그명 (소문자) |
| created_at | TIMESTAMPTZ | |

---

#### `project_tags` (프로젝트-태그 연결 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| project_id | UUID (FK) | → projects.id |
| tag_id | UUID (FK) | → tags.id |

PK: (project_id, tag_id)

---

#### `request_templates` (요청 템플릿 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| created_by | UUID (FK) | → profiles.id |
| content_type_id | TEXT (FK) | → content_types.id |
| title | TEXT | 템플릿 이름 |
| brief_snapshot | JSONB | 저장된 요청 폼 값 |
| is_shared | BOOLEAN | 조직 내 공유 여부 |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `notifications` (알림 — 유지)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| recipient_id | UUID (FK) | → profiles.id |
| type | TEXT | 알림 유형 코드 |
| title | TEXT | |
| body | TEXT | |
| link | TEXT | |
| related_project_id | UUID (FK, nullable) | → projects.id (신규) |
| is_read | BOOLEAN | |
| created_at | TIMESTAMPTZ | |

---

#### `notification_preferences` (알림 설정 — 신규)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| profile_id | UUID (FK, unique) | → profiles.id |
| status_change_inapp | BOOLEAN | 상태 변경 — 인앱 |
| status_change_email | BOOLEAN | 상태 변경 — 이메일 |
| delivery_inapp | BOOLEAN | 납품 완료 — 인앱 |
| delivery_email | BOOLEAN | 납품 완료 — 이메일 |
| revision_inapp | BOOLEAN | 수정 요청 — 인앱 (운영팀 수신) |
| revision_email | BOOLEAN | 수정 요청 — 이메일 (운영팀 수신) |
| comment_inapp | BOOLEAN | 댓글 — 인앱 |
| comment_email | BOOLEAN | 댓글 — 이메일 |
| updated_at | TIMESTAMPTZ | |

---

#### `project_csat` (납품 만족도 — Phase 2)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| project_id | UUID (FK, unique) | → projects.id |
| submitted_by | UUID (FK) | → profiles.id |
| score | INTEGER | 1-5 별점 |
| comment | TEXT | 자유 코멘트 |
| created_at | TIMESTAMPTZ | |

---

#### `support_tickets` (지원 티켓 — Phase 2)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| organization_id | UUID (FK) | → organizations.id |
| submitted_by | UUID (FK) | → profiles.id |
| assigned_to | UUID (FK, nullable) | → profiles.id |
| subject | TEXT | |
| body | TEXT | |
| status | ENUM | open / in_progress / resolved / closed |
| priority | ENUM | low / normal / high |
| related_project_id | UUID (FK, nullable) | → projects.id |
| resolved_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

---

#### `audit_logs` (감사 로그 — 유지)

| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | UUID (PK) | |
| actor_id | UUID (FK) | → profiles.id |
| action | TEXT | 액션 코드 |
| target_type | TEXT | 리소스 유형 |
| target_id | UUID | 리소스 ID |
| metadata | JSONB | 추가 컨텍스트 |
| ip_address | INET | |
| created_at | TIMESTAMPTZ | |

---

### 7-3. ERD V2 요약

```
신규 추가된 테이블 (8개):
  plans
  organization_subscriptions
  content_type_skills
  revision_attachments
  file_delivery_tokens
  tags / project_tags
  request_templates
  notification_preferences
  project_csat           (Phase 2)
  support_tickets        (Phase 2)

제거된 테이블 (1개):
  archive_items          → projects.status = ARCHIVED로 대체

컬럼 개선 (주요):
  profiles.role          → staff_role (nullable)
  organization_members.role → org_role
  projects에 estimated_delivery_date, final_version_id, draft_saved_at, cancelled_* 추가
  projects.status에 DRAFT, PENDING_INFO, UNDER_REVIEW, REVISION_REQUESTED 추가
  version_files.duration_seconds → file_metadata JSONB
  projects.internal_note 제거
  revision_requests.attachments TEXT[] 제거 → revision_attachments 테이블
  organizations에 account_manager_id 추가
```

---

## 8. 폴더 구조 설계 (V2 — 개선)

```
baikal-ai-content-studio/
├── public/
│   └── assets/
│
├── src/
│   ├── app/
│   │   ├── router.tsx
│   │   └── providers.tsx           전역 Provider 집합
│   │
│   ├── features/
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
│   │   │   │   ├── ProjectDetailTabs/
│   │   │   │   ├── BriefFormRenderer/    콘텐츠 유형별 동적 폼
│   │   │   │   ├── RevisionCounter/      수정 횟수 표시 (신규)
│   │   │   │   └── DeliveryDateBadge/    납품 예정일 표시 (신규)
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   │   ├── ProjectListPage.tsx
│   │   │   │   ├── ProjectDetailPage.tsx
│   │   │   │   ├── ProjectDraftsPage.tsx   (신규)
│   │   │   │   └── NewProjectPage.tsx
│   │   │   └── projectService.ts
│   │   │
│   │   ├── versions/
│   │   │   ├── components/
│   │   │   │   ├── VersionCard/
│   │   │   │   ├── VersionHistory/
│   │   │   │   ├── FilePlayer/             오디오 플레이어
│   │   │   │   └── FileMetadataDisplay/    유형별 메타데이터 (신규)
│   │   │   └── versionService.ts
│   │   │
│   │   ├── revisions/
│   │   │   ├── components/
│   │   │   │   ├── RevisionForm/
│   │   │   │   ├── RevisionHistory/
│   │   │   │   └── RevisionAttachmentUploader/ (신규)
│   │   │   └── revisionService.ts
│   │   │
│   │   ├── comments/
│   │   │   ├── components/
│   │   │   └── commentService.ts
│   │   │
│   │   ├── archive/
│   │   │   ├── components/
│   │   │   └── pages/
│   │   │
│   │   ├── organizations/
│   │   │   ├── components/
│   │   │   └── orgService.ts
│   │   │
│   │   ├── content-types/
│   │   │   ├── schemas/
│   │   │   │   ├── ai-music.schema.ts
│   │   │   │   ├── ai-voice.schema.ts
│   │   │   │   └── ai-script.schema.ts
│   │   │   └── contentTypeRegistry.ts
│   │   │
│   │   ├── plans/                          (신규)
│   │   │   ├── components/
│   │   │   │   └── PlanLimitIndicator/    사용량 한도 표시
│   │   │   └── planService.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── components/
│   │   │   └── notificationService.ts
│   │   │
│   │   ├── templates/                      (신규, Phase 2)
│   │   │   ├── components/
│   │   │   └── templateService.ts
│   │   │
│   │   └── admin/
│   │       ├── components/
│   │       │   ├── WorkloadPanel/          담당자 워크로드 (신규)
│   │       │   ├── AssignmentDropdown/     배정 시 워크로드 표시
│   │       │   └── UrgentProjectBanner/    긴급 건 상단 배너
│   │       └── pages/
│   │           ├── AdminDashboardPage.tsx
│   │           ├── AdminProjectsPage.tsx
│   │           ├── AdminProjectDetailPage.tsx
│   │           ├── AdminClientsPage.tsx
│   │           ├── AdminClientDetailPage.tsx
│   │           ├── AdminTeamPage.tsx       (신규, 운영팀 관리)
│   │           ├── AdminPlansPage.tsx      (Phase 2)
│   │           ├── AdminReportsPage.tsx    (Phase 2)
│   │           ├── AdminAuditLogsPage.tsx  (Phase 2)
│   │           └── AdminSettingsPage.tsx
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button/
│   │   │   │   ├── Badge/
│   │   │   │   ├── Modal/
│   │   │   │   ├── Toast/
│   │   │   │   ├── Dropdown/
│   │   │   │   ├── Input/
│   │   │   │   ├── Textarea/
│   │   │   │   ├── FileUpload/
│   │   │   │   ├── Spinner/
│   │   │   │   └── Tooltip/
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout/              고객 영역 레이아웃
│   │   │   │   ├── AdminLayout/            운영팀 영역 레이아웃
│   │   │   │   ├── PublicLayout/
│   │   │   │   ├── Sidebar/
│   │   │   │   └── TopNav/
│   │   │   └── feedback/
│   │   │       ├── EmptyState/
│   │   │       ├── ErrorBoundary/
│   │   │       └── PlanLimitWarning/       플랜 한도 초과 경고 (신규)
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── usePermission.ts
│   │   │   ├── useToast.ts
│   │   │   └── usePlanLimits.ts            (신규)
│   │   └── utils/
│   │       ├── format.ts
│   │       ├── date.ts
│   │       ├── statusColors.ts
│   │       └── permissions.ts              권한 체크 유틸 (신규)
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   └── queryClient.ts
│   │
│   ├── types/
│   │   ├── database.types.ts
│   │   ├── project.types.ts
│   │   ├── user.types.ts
│   │   ├── content.types.ts
│   │   └── plan.types.ts                   (신규)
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

## 9. 화면 목록 (V2 — 개선)

### 9-1. Public 화면 — 변경 없음

| ID | 경로 | 화면명 |
|----|------|--------|
| PUB-01 | `/` | 랜딩 페이지 |
| PUB-02 | `/about` | 소개 |
| PUB-03 | `/services` | 서비스 소개 |
| PUB-04 | `/pricing` | 요금제 |
| PUB-05 | `/contact` | 문의 |
| PUB-06 | `/login` | 로그인 |
| PUB-07 | `/signup` | 회원가입 |
| PUB-08 | `/forgot-password` | 비밀번호 찾기 |
| PUB-09 | `/reset-password` | 비밀번호 재설정 |

### 9-2. Client 화면 — V2 개선

| ID | 경로 | 화면명 | V1 대비 변경 |
|----|------|--------|-------------|
| CLT-01 | `/dashboard` | 대시보드 | 플랜 사용량 + 납품예정일 추가 |
| CLT-02 | `/projects` | 프로젝트 목록 | 상태 필터 12개, DRAFT 포함 |
| CLT-03 | `/projects/new` | 새 콘텐츠 요청 | Draft 자동 저장 |
| CLT-04 | `/projects/drafts` | 임시 저장 목록 | **신규** |
| CLT-05 | `/projects/:id` | 프로젝트 상세 | 탭 4개로 재구성 |
| CLT-06 | `/projects/:id?tab=overview` | 요청 개요 | 납품예정일 + 수정 잔여 횟수 표시 |
| CLT-07 | `/projects/:id?tab=deliverables` | 결과물 | 버전 + 미리보기 + 승인 통합 |
| CLT-08 | `/projects/:id?tab=communication` | 커뮤니케이션 | 수정요청 + 댓글 통합 |
| CLT-09 | `/projects/:id?tab=files` | 납품 파일 | Signed URL 다운로드 |
| CLT-10 | `/archive` | 아카이브 | ARCHIVED 상태 프로젝트 뷰 |
| CLT-11 | `/archive/:id` | 아카이브 상세 | |
| CLT-12 | `/team` | 팀 관리 | org_role 표시 개선 |
| CLT-13 | `/settings/profile` | 프로필 설정 | |
| CLT-14 | `/settings/notifications` | 알림 설정 | **신규** (notification_preferences) |
| CLT-15 | `/settings/security` | 보안 설정 | |
| CLT-16 | `/notifications` | 알림 목록 | |
| CLT-17 | `/support` | 문의 | MVP: 댓글 기반, Phase 2: 티켓 |

### 9-3. Admin 화면 — V2 개선

| ID | 경로 | 화면명 | V1 대비 변경 |
|----|------|--------|-------------|
| ADM-01 | `/admin` | 운영 대시보드 | 긴급 건 섹션 + 배정 대기 섹션 |
| ADM-02 | `/admin/projects` | 전체 프로젝트 | 배정 대기 / 마감 임박 필터 추가 |
| ADM-03 | `/admin/projects/:id` | 프로젝트 운영 | 탭 4개로 재구성 |
| ADM-04 | `/admin/projects/:id?tab=brief` | 요청서 확인 | |
| ADM-05 | `/admin/projects/:id?tab=work` | 작업 패널 | 담당 배정 + 업로드 + 상태 변경 |
| ADM-06 | `/admin/projects/:id?tab=communication` | 커뮤니케이션 | 내부/외부 코멘트 통합 |
| ADM-07 | `/admin/projects/:id?tab=history` | 상태 이력 | |
| ADM-08 | `/admin/clients` | 고객 목록 | 플랜 + 전담 매니저 표시 |
| ADM-09 | `/admin/clients/:id` | 고객 상세 | 탭 구조 (정보/멤버/프로젝트) |
| ADM-10 | `/admin/archive` | 전체 아카이브 | |
| ADM-11 | `/admin/content-types` | 콘텐츠 유형 관리 | |
| ADM-12 | `/admin/team` | 운영팀 계정 관리 | **신규** (V1에서 members) |
| ADM-13 | `/admin/team/:id` | 매니저 상세 | **신규** 전문 분야 설정 포함 |
| ADM-14 | `/admin/plans` | 요금제 관리 | **신규** Phase 2 화면, MVP은 DB만 |
| ADM-15 | `/admin/reports` | 리포트 | Phase 2 |
| ADM-16 | `/admin/settings` | 플랫폼 설정 | |
| ADM-17 | `/admin/audit-logs` | 감사 로그 | Phase 2 |

---

## 10. 화면별 컴포넌트 (V2 — 개선)

### 랜딩 페이지 (PUB-01) — 변경 없음
- `HeroSection`, `ServiceTypeGrid`, `WorkflowSteps`
- `ClientLogos`, `PricingTeaser`, `ContactCTA`, `TopNav`, `Footer`

---

### 대시보드 (CLT-01) — V2 개선

- `StatsSummaryBar` — 전체 / 진행 중 / 완료 건수
- `PlanUsageBar` — **신규** 이번 달 요청 N건 / 플랜 한도 표시
- `DeliveryCalendarPreview` — **신규** 이번 주 납품 예정 건
- `RecentProjectList` — 최근 프로젝트 카드 (납품예정일 표시)
- `ActionRequiredBanner` — **신규** 고객 액션 필요 건 (PENDING_INFO, UNDER_REVIEW) 강조
- `ActivityFeed`
- `QuickRequestButton`

---

### 새 콘텐츠 요청 (CLT-03) — V2 개선

- `ContentTypeSelector`
- `BriefFormRenderer` — JSON Schema 기반 동적 폼
- `DraftAutoSaveIndicator` — **신규** "N분 전 자동 저장됨" 표시
- `ReferenceUploader`
- `DeadlinePicker`
- `RevisionPolicyNotice` — **신규** "플랜 기준 수정 N회 포함" 안내
- `FormProgressStepper`
- `SubmitConfirmModal`

---

### 프로젝트 상세 (CLT-05) — V2 개선 (탭 4개로 통합)

**공통 헤더 영역**
- `ProjectDetailHeader` — 제목 + 상태 배지 + 납품예정일 + 수정 잔여 횟수
- `ProjectTabs` — Overview / Deliverables / Communication / Files

**Overview 탭**
- `BriefSummaryCard`
- `StatusTimeline` — 상태 변경 이력 타임라인
- `AssigneeInfo`
- `DeadlineCard` — **신규** 고객 희망일 + 운영팀 납품 예정일

**Deliverables 탭**
- `VersionList`
- `VersionCard` — 버전 번호, 라벨, 날짜, 파일 목록
- `FilePlayer` — 음악/음성 인라인 재생
- `FileMetadataDisplay` — **신규** 유형별 메타데이터 표시
- `ApproveButton` + 확인 모달
- `RevisionCounterBadge` — **신규** "수정 N회 중 M회 사용"

**Communication 탭**
- `RevisionRequestForm` — 공식 수정 요청 작성
- `RevisionHistoryList`
- `CommentThread` — 일반 댓글
- `CommentInput`
- `InternalNoteToggle` — 운영팀 전용

**Files 탭**
- `FinalFileList`
- `FileDownloadButton` — Signed URL 기반
- `BulkDownloadButton` — Phase 2

---

### 운영 대시보드 (ADM-01) — V2 개선

- `UrgentProjectBanner` — **신규** 긴급/마감 임박 건 상단 고정
- `AssignmentQueueCard` — **신규** 배정 대기 건 수
- `OperationStatCards`
- `WorkloadOverview` — **신규** 매니저별 현재 담당 건수 (Phase 2 상세)
- `ContentTypeBreakdown`
- `RecentActivityFeed`

---

### 프로젝트 운영 상세 (ADM-03) — V2 개선

**공통 헤더**
- `AdminProjectDetailHeader` — 우선순위 배지 + 마감일 경고 포함

**Brief 탭**
- `ClientBriefViewer`
- `ClientInfoCard` — 요청 고객 정보

**Work 탭**
- `AssignmentPanel` — **개선** 배정 드롭다운에 담당자별 현재 건수 표시
- `EstimatedDeliveryDateSetter` — **신규** 납품 예정일 설정
- `StatusChangeControl`
- `VersionUploadPanel`
- `InternalQualityChecklist` — **신규** 콘텐츠 유형별 내부 검토 체크리스트

**Communication 탭**
- `CommentThread` — 내부/외부 코멘트 구분 표시
- `RevisionRequestViewer`

**History 탭**
- `StatusHistoryList`
- `AssignmentHistoryList`

---

## 11. MVP 범위 정의 (V2 — 재정의)

### Phase 1 MVP — 반드시 구현

#### 인증 & 권한
- [ ] 이메일/비밀번호 로그인
- [ ] 비밀번호 재설정
- [ ] Staff 역할 기반 라우트 보호 (Manager / Admin / Super Admin)
- [ ] 조직 멤버 역할 기반 기능 제한 (Owner / Member / Viewer)
- [ ] 조직 초대 (이메일 링크)

#### 플랜 & 제한
- [ ] 기본 플랜 3종 DB 생성 (Starter / Professional / Enterprise)
- [ ] 조직별 플랜 할당 (Admin 수동)
- [ ] 요청 제출 시 월 요청 건수 한도 체크
- [ ] 수정 요청 시 max_revisions 한도 체크

#### 콘텐츠 요청
- [ ] AI 음악 / AI 음성 / AI 스크립트 요청 폼
- [ ] Draft 자동 저장 (30초 인터벌)
- [ ] 임시 저장 목록 화면
- [ ] 요청 제출 → 프로젝트 생성 (REQUESTED)

#### 프로젝트 관리
- [ ] 프로젝트 목록 (상태 12개 필터)
- [ ] 프로젝트 상세 (4탭 구조)
- [ ] 상태 추적 및 배지 표시
- [ ] 납품 예정일 표시 (운영팀 설정)
- [ ] 수정 잔여 횟수 표시
- [ ] 상태 변경 이력 타임라인

#### 결과물 관리
- [ ] 버전 업로드 (운영팀)
- [ ] 파일 메타데이터 JSONB 저장
- [ ] 음악/음성 인라인 재생
- [ ] 최종 승인 (Org Owner만)
- [ ] 납품 처리 → 자동 ARCHIVED
- [ ] Signed URL 기반 파일 다운로드 (만료 처리)

#### 커뮤니케이션
- [ ] 공식 수정 요청 (revision_requests)
- [ ] 일반 댓글 (project_comments)
- [ ] 내부 코멘트 (is_internal)
- [ ] PENDING_INFO 상태에서 고객 추가 정보 제공 폼

#### 알림
- [ ] 인앱 알림 (핵심 상태 변경, 납품 완료)
- [ ] 이메일 알림 (납품 완료, 고객 액션 필요)
- [ ] 알림 설정 화면 (notification_preferences)

#### 운영 관리
- [ ] 운영 대시보드 (긴급 건 섹션 + 배정 대기)
- [ ] 전체 프로젝트 목록 + 배정 대기 필터
- [ ] 담당자 배정 (드롭다운에 현재 담당 건수 표시)
- [ ] 납품 예정일 설정
- [ ] 매니저 전문 분야 설정 (content_type_skills)
- [ ] 고객 조직 관리 + 플랜 할당

---

### Phase 2 — 2차 개발

- AI 영상 / AI 이미지 콘텐츠 유형 (file_metadata 확장)
- 납품 만족도(CSAT) 수집 화면
- 지원 티켓 시스템 화면
- 감사 로그 조회 화면
- 운영 통계 리포트 (기간별, 조직별, 유형별)
- 담당자 워크로드 상세 뷰
- 마감 캘린더 뷰
- 벌크 다운로드 (ZIP)
- 요청 템플릿 저장 / 재사용
- 구독 / 플랜 관리 화면
- 버전 비교 뷰 (v1 vs v2 나란히)
- SLA 경보 (마감 D-1 자동 알림)

---

### Phase 3 — 3차 개발

- AI PPT / AI 제안서 / AI SNS 콘텐츠 유형
- SNS 번들 납품 구조 (플랫폼별 파일 세트)
- 조직별 커스텀 브랜딩 (로고, 색상 테마)
- Webhook 발송 설정
- 계약 / 인보이스 관리
- SLA 자동 모니터링 + 경보 시스템
- 고객사 내부 결재 (팀원 요청 → 팀장 승인 후 제출)
- 멀티 언어 (한국어 / 영어)
- 고급 아카이브 검색 (전문 검색, 태그 클라우드)
- 알림 이메일 템플릿 관리자 편집

---

### Phase 4 — 향후

- AI 챗봇 콘텐츠 유형
- 멀티모달 번들 요청 (음악 + 영상 패키지)
- 엔터프라이즈 SSO (SAML/OIDC)
- 화이트 레이블 서비스
- API 연동 (고객사 자체 시스템 → Baikal API)

---

## 12. 왜 운영형 SaaS 플랫폼인가 (V2 — 보완)

### 일반 AI 사이트 vs BAIKAL AI Content Studio

```
일반 AI 사이트:
  사용자 → AI 도구 → 결과물 즉시 생성 → 끝
  품질 관리 없음 / 이력 없음 / 수정 없음 / 계약 없음

BAIKAL AI Content Studio:
  고객 요구사항 전달 (브리프)
        ↓
  플랫폼이 요청을 구조화하여 접수
        ↓
  운영팀 배정 + 납품 예정일 약속 (SLA)
        ↓
  AI 도구 + 전문 운영팀 = 결과물 생성
        ↓
  내부 품질 검토 통과 후 고객에게 전달
        ↓
  고객 피드백 + 수정 (횟수 관리)
        ↓
  최종 승인 → 납품 → 아카이브 영구 보관
        ↓
  납품 만족도(CSAT) 수집 (Phase 2)
```

### 운영형 SaaS의 7가지 핵심 요소

| # | 요소 | 설명 | V1 | V2 |
|---|------|------|----|----|
| 1 | 조직 단위 운영 | 기업 단위로 계정 및 프로젝트 관리 | ✓ | ✓ |
| 2 | 플랜 기반 서비스 제한 | 월 요청 건수, 수정 횟수, 스토리지 | ✗ | ✓ |
| 3 | SLA 약속 및 추적 | 납품 예정일 설정·표시·이력 | ✗ | ✓ |
| 4 | 다단계 품질 보증 | AI 생성 → 내부 검토 → 고객 승인 | ✓ | ✓ |
| 5 | 버전 관리 및 수정 이력 | 횟수 제한 포함 공식 수정 관리 | 부분 | ✓ |
| 6 | 납품 이력 및 아카이브 | 영구 보관, 재다운로드 | ✓ | ✓ |
| 7 | 멀티 콘텐츠 확장성 | 플러그인형 콘텐츠 유형 구조 | 부분 | ✓ |

### 결론

BAIKAL AI Content Studio는 **AI를 내부 도구로 활용하는 B2B 콘텐츠 납품 서비스 플랫폼**이다.

고객이 배워야 할 것: 없다.
고객이 선택해야 할 AI 도구: 없다.
고객이 하는 일: **무엇을 원하는지** 구조화된 폼으로 전달하는 것뿐이다.

플랫폼은 그 요구사항을 **계약 기반 플랜으로 수신**하고,
**전담 운영팀 + AI 도구**의 결합으로 결과물을 만들어,
**SLA를 지켜 약속된 날짜에 납품**하며,
**수정 횟수까지 관리**하면서,
**납품 완료 후에는 아카이브에서 영구 재활용** 가능하도록 보관한다.

이것이 AI 음악 사이트가 아니라
**운영형 B2B AI 콘텐츠 SaaS 플랫폼**인 이유다.

---

## 부록 — V1 vs V2 변경 요약

| 항목 | V1 | V2 | 변경 이유 |
|------|----|----|----------|
| 권한 구조 | Manager ⊃ Client (상속) | Staff / Org 완전 분리 | 내외부 경계 모호성 해소 |
| 상태 수 | 10개 | 12개 (DRAFT, PENDING_INFO 추가) | Workflow 엣지 케이스 처리 |
| REVIEW 상태명 | REVIEW | UNDER_REVIEW | 명칭 혼란 해소 (동사 명확화) |
| REVISION 상태명 | REVISION | REVISION_REQUESTED | 고객 수정 요청 vs 진행 중 구분 |
| archive_items 테이블 | 있음 | 제거 | projects 중복 데이터 정규화 |
| version_files 메타데이터 | duration_seconds | file_metadata JSONB | Phase 2+ 확장성 |
| revision 첨부 파일 | TEXT[] | revision_attachments 테이블 | 정규화 |
| 요금제 | organizations.plan ENUM | plans + org_subscriptions 테이블 | B2B 필수 요소 |
| 납품 예정일 | 없음 | estimated_delivery_date | SLA 약속 기능 |
| Draft 저장 | 없음 | DRAFT 상태 + draft_saved_at | 고객 이탈 방지 |
| 프로젝트 상세 탭 | 5탭 | 4탭 (통합) | UX 흐름 개선 |
| 파일 다운로드 | 직접 URL | file_delivery_tokens (Signed) | 보안 |
| 매니저 전문 분야 | 없음 | content_type_skills 테이블 | Phase 2 확장 대비 |
| 알림 설정 | 없음 | notification_preferences 테이블 | 사용자 경험 |
| 수정 횟수 표시 | 없음 | RevisionCounterBadge 컴포넌트 | 고객 정보 제공 |
| 담당자 배정 UX | 드롭다운만 | 드롭다운 + 현재 담당 건수 | 운영 효율 |
| 내부 메모 | projects.internal_note | project_comments.is_internal | 정규화 |

---

*설계 V2 완료 — 다음 단계: Supabase SQL 작성 → 기본 인증 → 프로젝트 CRUD 순으로 개발 착수*
