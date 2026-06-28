import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  FileAudio,
  FileText,
  Lock,
  MessageSquare,
  Clock,
  CheckCircle2,
  User,
  Tag,
  ExternalLink,
  X,
  UserCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { DataCard } from '@/components/ui/DataCard'
import { StatusBadge, SlaStatusBadge, PriorityBadge, Badge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  ADMIN_MOCK_PROJECTS,
  ADMIN_MOCK_PROJECT_DETAIL,
  ADMIN_MOCK_STAFF_LOAD,
  type AdminMockProject,
  type AdminMockProjectDetail,
  type AdminMockTimelineEntry,
  type AdminMockComment,
  type AdminMockFile,
  type AdminMockRevision,
} from '@/mock/admin.mock'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'

type DetailTab = 'overview' | 'brief' | 'files' | 'revisions' | 'comments' | 'activity'

const DETAIL_TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: '개요' },
  { key: 'brief', label: '요청서' },
  { key: 'files', label: '파일/버전' },
  { key: 'revisions', label: '수정 요청' },
  { key: 'comments', label: '댓글' },
  { key: 'activity', label: '활동 로그' },
]

function StatusTimeline({ timeline }: { currentStatus: string; timeline: AdminMockTimelineEntry[] }) {
  return (
    <div className="flex flex-col gap-3">
      {timeline.map((entry, i) => (
        <div key={entry.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className={cn(
              'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 text-xs',
              i === timeline.length - 1
                ? 'border-primary-500 bg-primary-500 text-white'
                : 'border-green-400 bg-green-50 text-green-600',
            )}>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
            {i < timeline.length - 1 && <div className="mt-1 h-full w-px bg-slate-200" />}
          </div>
          <div className="pb-4 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={entry.status} mode="internal" size="sm" />
              <span className="text-xs text-slate-500">{entry.label}</span>
            </div>
            <div className="mt-1 text-xs text-slate-400">
              <span>{entry.actor}</span>
              <span className="mx-1">·</span>
              <span>{new Date(entry.timestamp).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function CommentItem({ comment }: { comment: AdminMockComment }) {
  return (
    <div className={cn(
      'rounded-lg p-3 border',
      comment.isInternal
        ? 'border-amber-200 bg-amber-50'
        : comment.authorType === 'staff'
        ? 'border-blue-100 bg-blue-50'
        : 'border-slate-200 bg-white',
    )}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className={cn(
          'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold flex-shrink-0',
          comment.authorType === 'staff' ? 'bg-primary-100 text-primary-700' : 'bg-slate-200 text-slate-600',
        )}>
          {comment.author.slice(0, 1)}
        </div>
        <span className="text-xs font-medium text-slate-700">{comment.author}</span>
        {comment.isInternal && (
          <span className="flex items-center gap-0.5 text-[10px] text-amber-600 font-medium">
            <Lock className="h-3 w-3" /> 내부 메모
          </span>
        )}
        <span className="ml-auto text-[11px] text-slate-400">
          {new Date(comment.timestamp).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <p className="text-sm text-slate-700 leading-relaxed">{comment.content}</p>
    </div>
  )
}

function RevisionItem({ rev }: { rev: AdminMockRevision }) {
  const STATUS_CFG = {
    pending: { label: '대기 중', color: 'amber' as const },
    acknowledged: { label: '확인됨', color: 'blue' as const },
    in_progress: { label: '처리 중', color: 'indigo' as const },
    resolved: { label: '완료', color: 'green' as const },
  }
  const cfg = STATUS_CFG[rev.status]
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-2 flex-wrap mb-1.5">
        <Badge label={cfg.label} color={cfg.color} size="sm" dot />
        <span className="text-xs text-slate-500">수정 {rev.revisionNumber}/{rev.maxRevisions}회</span>
        <span className="text-xs text-slate-400">요청: {rev.requester}</span>
      </div>
      <p className="text-sm text-slate-700">{rev.description}</p>
      <p className="mt-1.5 text-[11px] text-slate-400">
        {new Date(rev.createdAt).toLocaleDateString('ko-KR')}
        {rev.resolvedAt && ` → 완료 ${new Date(rev.resolvedAt).toLocaleDateString('ko-KR')}`}
      </p>
    </div>
  )
}

function FileItem({ file }: { file: AdminMockFile }) {
  const isAudio = file.fileType.startsWith('audio')
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 hover:bg-slate-50 transition-colors">
      <div className={cn(
        'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg',
        isAudio ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600',
      )}>
        {isAudio ? <FileAudio className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{file.fileName}</p>
        <p className="text-xs text-slate-500">{file.versionLabel} · {file.fileSize} · {file.uploadedBy}</p>
      </div>
      {file.isFinal && <Badge label="최종본" color="green" size="sm" />}
      <Button variant="ghost" size="sm" disabled title="Supabase Storage 연결 후 사용 가능">다운로드</Button>
    </div>
  )
}

// 담당자 선택 모달
function AssigneePicker({
  current,
  onSelect,
  onClose,
}: {
  current: string | null
  onSelect: (name: string, initial: string) => void
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-80 rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-800">담당자 선택</h3>
          <button onClick={onClose} className="rounded p-1 hover:bg-slate-100 transition-colors">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>
        <ul className="max-h-60 overflow-y-auto py-1">
          {ADMIN_MOCK_STAFF_LOAD.map((staff) => (
            <li
              key={staff.name}
              onClick={() => { onSelect(staff.name, staff.avatarInitial); onClose() }}
              className={cn(
                'flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors',
                current === staff.name && 'bg-primary-50',
              )}
            >
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                {staff.avatarInitial}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{staff.name}</p>
                <p className="text-xs text-slate-500">{staff.role} · 진행 {staff.activeProjects}건</p>
              </div>
              {current === staff.name && (
                <UserCheck className="h-4 w-4 text-primary-600" />
              )}
            </li>
          ))}
          <li
            onClick={() => { onSelect('', ''); onClose() }}
            className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-red-50 transition-colors"
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100">
              <User className="h-4 w-4 text-slate-400" />
            </div>
            <span className="text-sm text-slate-500">배정 해제</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

// 작업 패널 (우측 사이드)
function ActionPanel({
  project,
  assignee,
  assigneeInitial,
  onOpenPicker,
}: {
  project: AdminMockProject
  assignee: string | null
  assigneeInitial: string | null
  onOpenPicker: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* 현재 상태 */}
      <DataCard title="현재 상태">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">상태</span>
            <StatusBadge status={project.status} mode="internal" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">우선순위</span>
            <PriorityBadge priority={project.priority} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">SLA</span>
            <SlaStatusBadge status={project.slaStatus} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">마감일</span>
            <span className="text-sm font-medium text-slate-700">{project.dueDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">수정 횟수</span>
            <span className="text-sm text-slate-700">{project.revisionCount}/{project.maxRevisions}</span>
          </div>
        </div>
      </DataCard>

      {/* 담당자 */}
      <DataCard title="담당자">
        {assignee ? (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
              {assigneeInitial}
            </div>
            <span className="text-sm font-medium text-slate-700">{assignee}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <User className="h-4 w-4" />
            미배정
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          fullWidth
          className="mt-3"
          onClick={onOpenPicker}
        >
          담당자 {assignee ? '변경' : '배정'}
        </Button>
      </DataCard>

      {/* 작업 버튼 */}
      <DataCard title="작업">
        <div className="flex flex-col gap-2">
          <Button variant="primary" fullWidth size="sm" disabled title="Supabase 연결 후 사용 가능">
            상태 변경
          </Button>
          <Button variant="outline" fullWidth size="sm" disabled title="Supabase Storage 연결 후 사용 가능">
            파일 업로드
          </Button>
          <Button variant="outline" fullWidth size="sm" disabled title="차후 구현 예정">
            댓글 작성
          </Button>
        </div>
      </DataCard>

      {/* 고객사 정보 */}
      <DataCard title="고객사">
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">고객사</span>
            <span className="font-medium text-slate-700">{project.orgName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">요청자</span>
            <span className="text-slate-700">{project.requester}</span>
          </div>
        </div>
      </DataCard>
    </div>
  )
}

export function AdminProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const [showPicker, setShowPicker] = useState(false)

  // id에 해당하는 프로젝트 찾기 (mock: proj-002면 detail, 나머지는 기본 정보만)
  const project: AdminMockProject | undefined =
    ADMIN_MOCK_PROJECTS.find((p) => p.id === id)

  const [assignee, setAssignee] = useState<string | null>(project?.assignee ?? null)
  const [assigneeInitial, setAssigneeInitial] = useState<string | null>(project?.assigneeInitial ?? null)

  function handleAssigneeSelect(name: string, initial: string) {
    setAssignee(name || null)
    setAssigneeInitial(initial || null)
  }

  const detail: AdminMockProjectDetail | null =
    id === 'proj-002' ? ADMIN_MOCK_PROJECT_DETAIL : null

  if (!project) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <Breadcrumb items={[{ label: '어드민 포털' }, { label: '프로젝트 관리' }, { label: '상세' }]} />
        <EmptyState title="프로젝트를 찾을 수 없습니다" action={<Button onClick={() => navigate(ROUTES.ADMIN_PROJECTS)}>목록으로</Button>} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '어드민 포털' }, { label: '프로젝트 관리', to: ROUTES.ADMIN_PROJECTS }, { label: project.title }]} />

      <div className="flex items-start gap-3">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(ROUTES.ADMIN_PROJECTS)}>
          목록
        </Button>
        <PageHeader
          title={project.title}
          subtitle={`${project.orgName} · ${project.contentType} · 요청: ${project.requester}`}
        />
      </div>

      <div className="flex gap-6 flex-col xl:flex-row">
        {/* 메인 영역 */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* 탭 */}
          <div className="flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {DETAIL_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex-shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap',
                  activeTab === tab.key
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 탭 컨텐츠 */}
          {activeTab === 'overview' && (
            <DataCard title="프로젝트 개요">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-400">상태</dt>
                  <dd className="mt-0.5"><StatusBadge status={project.status} mode="internal" size="sm" /></dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">우선순위</dt>
                  <dd className="mt-0.5"><PriorityBadge priority={project.priority} size="sm" /></dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">SLA 상태</dt>
                  <dd className="mt-0.5"><SlaStatusBadge status={project.slaStatus} size="sm" /></dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">마감일</dt>
                  <dd className="mt-0.5 text-sm text-slate-800">{project.dueDate}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">담당자</dt>
                  <dd className="mt-0.5 text-sm text-slate-800">{project.assignee ?? '미배정'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">수정 횟수</dt>
                  <dd className="mt-0.5 text-sm text-slate-800">{project.revisionCount}/{project.maxRevisions}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">요청일</dt>
                  <dd className="mt-0.5 text-sm text-slate-800">{new Date(project.createdAt).toLocaleDateString('ko-KR')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">콘텐츠 유형</dt>
                  <dd className="mt-0.5 text-sm text-slate-800">{project.contentType}</dd>
                </div>
              </dl>

              {detail && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h4 className="mb-3 text-sm font-medium text-slate-700">상태 타임라인</h4>
                  <StatusTimeline currentStatus={project.status} timeline={detail.timeline} />
                </div>
              )}
            </DataCard>
          )}

          {activeTab === 'brief' && (
            <DataCard title="고객 요청서">
              {detail ? (
                <dl className="flex flex-col gap-4">
                  {[
                    { label: '제작 목적', value: detail.purpose },
                    { label: '타겟 대상', value: detail.targetAudience },
                    { label: '톤 & 무드', value: detail.tone },
                    { label: '길이 / 분량', value: detail.duration },
                    { label: '참고 자료', value: detail.referenceUrl },
                  ].map(({ label, value }) => value && (
                    <div key={label}>
                      <dt className="text-xs font-medium text-slate-500">{label}</dt>
                      <dd className="mt-0.5 text-sm text-slate-800 leading-relaxed">
                        {label === '참고 자료' ? (
                          <a href={value} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary-600 hover:underline">
                            {value} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-slate-500">이 프로젝트의 상세 브리프 정보는 Supabase 연결 후 표시됩니다.</p>
              )}
            </DataCard>
          )}

          {activeTab === 'files' && (
            <DataCard title={`파일/버전 ${detail?.files.length ?? 0}개`} noPadding>
              {!detail || detail.files.length === 0 ? (
                <EmptyState title="업로드된 파일이 없습니다" size="sm" className="p-6" />
              ) : (
                <div className="flex flex-col gap-2 p-4">
                  {detail.files.map((f) => <FileItem key={f.id} file={f} />)}
                </div>
              )}
            </DataCard>
          )}

          {activeTab === 'revisions' && (
            <DataCard title={`수정 요청 ${detail?.revisions.length ?? 0}건`}>
              {!detail || detail.revisions.length === 0 ? (
                <EmptyState title="수정 요청이 없습니다" size="sm" />
              ) : (
                <div className="flex flex-col gap-2">
                  {detail.revisions.map((r) => <RevisionItem key={r.id} rev={r} />)}
                </div>
              )}
            </DataCard>
          )}

          {activeTab === 'comments' && (
            <DataCard title={`댓글 ${detail?.comments.length ?? 0}개`}>
              {!detail || detail.comments.length === 0 ? (
                <EmptyState title="댓글이 없습니다" size="sm" />
              ) : (
                <div className="flex flex-col gap-2">
                  {detail.comments.map((c) => <CommentItem key={c.id} comment={c} />)}
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                fullWidth
                disabled
                leftIcon={<MessageSquare className="h-4 w-4" />}
                className="mt-4"
                title="차후 구현 예정"
              >
                댓글 작성
              </Button>
            </DataCard>
          )}

          {activeTab === 'activity' && (
            <DataCard title="활동 로그">
              {!detail || detail.timeline.length === 0 ? (
                <EmptyState title="활동 내역이 없습니다" size="sm" />
              ) : (
                <div className="flex flex-col gap-2">
                  {[...detail.timeline].reverse().map((entry) => (
                    <div key={entry.id} className="flex items-start gap-3 text-sm">
                      <div className={cn(
                        'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs',
                        entry.actorType === 'staff' ? 'bg-primary-100 text-primary-700' : 'bg-green-100 text-green-700',
                      )}>
                        {entry.actorType === 'staff' ? <Tag className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={entry.status} mode="internal" size="sm" />
                          <span className="text-xs text-slate-500">{entry.label}</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {entry.actor} · {new Date(entry.timestamp).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </DataCard>
          )}
        </div>

        {/* 우측 작업 패널 */}
        <div className="w-full xl:w-72 flex-shrink-0">
          {showPicker && (
            <AssigneePicker
              current={assignee}
              onSelect={handleAssigneeSelect}
              onClose={() => setShowPicker(false)}
            />
          )}
          <ActionPanel
            project={project}
            assignee={assignee}
            assigneeInitial={assigneeInitial}
            onOpenPicker={() => setShowPicker(true)}
          />
        </div>
      </div>
    </div>
  )
}
