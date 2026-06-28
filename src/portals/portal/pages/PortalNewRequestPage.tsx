import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Music, Mic, FileText, Video, Image, ArrowLeft, ArrowRight, CheckCircle2, Send } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'

interface ContentTypeOption {
  code: string
  label: string
  description: string
  icon: React.ElementType
  color: string
  estimatedDays: number
  comingSoon?: boolean
}

const CONTENT_TYPES: ContentTypeOption[] = [
  {
    code: 'ai-music',
    label: 'AI 음악',
    description: '브랜드 BGM, 광고 음악, 배경음악 제작',
    icon: Music,
    color: 'bg-purple-50 text-purple-600 border-purple-200',
    estimatedDays: 5,
  },
  {
    code: 'ai-voice',
    label: 'AI 보이스',
    description: '내레이션, TTS, 광고 음성 제작',
    icon: Mic,
    color: 'bg-blue-50 text-blue-600 border-blue-200',
    estimatedDays: 3,
  },
  {
    code: 'ai-script',
    label: 'AI 스크립트',
    description: '영상 스크립트, SNS 카피, 광고 문구 작성',
    icon: FileText,
    color: 'bg-green-50 text-green-600 border-green-200',
    estimatedDays: 2,
  },
  {
    code: 'ai-video',
    label: 'AI 영상',
    description: '숏폼 영상, 홍보 영상, 릴스 제작',
    icon: Video,
    color: 'bg-amber-50 text-amber-600 border-amber-200',
    estimatedDays: 7,
    comingSoon: true,
  },
  {
    code: 'ai-image',
    label: 'AI 이미지',
    description: '썸네일, 배너, 제품 이미지 생성',
    icon: Image,
    color: 'bg-rose-50 text-rose-600 border-rose-200',
    estimatedDays: 2,
    comingSoon: true,
  },
]

type Step = 'type' | 'brief' | 'confirm'

const STEPS: { key: Step; label: string }[] = [
  { key: 'type', label: '유형 선택' },
  { key: 'brief', label: '브리프 작성' },
  { key: 'confirm', label: '제출 확인' },
]

interface BriefFormData {
  title: string
  purpose: string
  targetAudience: string
  tone: string
  duration: string
  referenceUrl: string
  additionalInfo: string
  requestedDueDate: string
}

const EMPTY_BRIEF: BriefFormData = {
  title: '',
  purpose: '',
  targetAudience: '',
  tone: '',
  duration: '',
  referenceUrl: '',
  additionalInfo: '',
  requestedDueDate: '',
}

export function PortalNewRequestPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('type')
  const [selectedType, setSelectedType] = useState<ContentTypeOption | null>(null)
  const [brief, setBrief] = useState<BriefFormData>(EMPTY_BRIEF)
  const [submitted, setSubmitted] = useState(false)

  const currentStepIndex = STEPS.findIndex((s) => s.key === step)

  function handleTypeSelect(type: ContentTypeOption) {
    if (type.comingSoon) return
    setSelectedType(type)
  }

  function handleBriefChange(key: keyof BriefFormData, value: string) {
    setBrief((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    // Supabase 연결 후 실제 제출 API 호출 예정
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '새 요청' }]} />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800">요청이 접수되었습니다</h2>
          <p className="mt-2 text-sm text-slate-500">
            담당 팀이 검토 후 연락드리겠습니다. 보통 1 영업일 이내에 처리됩니다.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="outline" onClick={() => navigate(ROUTES.PORTAL_PROJECTS)}>프로젝트 목록으로</Button>
            <Button onClick={() => { setSubmitted(false); setStep('type'); setSelectedType(null); setBrief(EMPTY_BRIEF) }}>추가 요청하기</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '새 요청' }]} />

      <PageHeader title="새 콘텐츠 요청" subtitle="원하는 콘텐츠 유형을 선택하고 브리프를 작성하세요" />

      {/* 스텝 인디케이터 */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  i < currentStepIndex ? 'bg-primary-600 text-white' :
                  i === currentStepIndex ? 'bg-primary-600 text-white ring-4 ring-primary-100' :
                  'bg-slate-200 text-slate-500',
                )}
              >
                {i < currentStepIndex ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span className={cn('text-sm font-medium', i === currentStepIndex ? 'text-slate-800' : 'text-slate-400')}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('mx-3 h-px w-8 sm:w-16', i < currentStepIndex ? 'bg-primary-300' : 'bg-slate-200')} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: 유형 선택 */}
      {step === 'type' && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-500">제작하실 콘텐츠 유형을 선택하세요</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONTENT_TYPES.map((type) => {
              const Icon = type.icon
              const isSelected = selectedType?.code === type.code
              return (
                <button
                  key={type.code}
                  onClick={() => handleTypeSelect(type)}
                  disabled={type.comingSoon}
                  className={cn(
                    'relative flex flex-col gap-3 rounded-xl border-2 p-4 text-left transition-all',
                    type.comingSoon
                      ? 'cursor-not-allowed opacity-50 border-slate-200 bg-slate-50'
                      : isSelected
                      ? 'border-primary-500 bg-primary-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-sm cursor-pointer',
                  )}
                >
                  {type.comingSoon && (
                    <span className="absolute right-3 top-3 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      준비 중
                    </span>
                  )}
                  {isSelected && (
                    <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-primary-600" />
                  )}
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg border', type.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{type.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{type.description}</p>
                  </div>
                  <p className="text-xs text-slate-400">예상 납품 {type.estimatedDays}일</p>
                </button>
              )
            })}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate(ROUTES.PORTAL_PROJECTS)}>취소</Button>
            <Button
              disabled={!selectedType}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep('brief')}
            >
              다음
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: 브리프 작성 */}
      {step === 'brief' && selectedType && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3">
            <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg border text-sm', selectedType.color)}>
              <selectedType.icon className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-medium text-slate-700">{selectedType.label}</span>
              <span className="ml-2 text-xs text-slate-400">예상 납품 {selectedType.estimatedDays}일</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="프로젝트 제목"
              required
              placeholder="예: 2025 여름 캠페인 BGM"
              value={brief.title}
              onChange={(e) => handleBriefChange('title', e.target.value)}
              containerClassName="sm:col-span-2"
            />
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-slate-700">
                제작 목적 <span className="text-danger-600">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="어떤 용도로 사용하실 콘텐츠인지 설명해 주세요"
                value={brief.purpose}
                onChange={(e) => handleBriefChange('purpose', e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>
            <Input
              label="타겟 대상"
              placeholder="예: 20-30대 직장인, B2B 기업 고객"
              value={brief.targetAudience}
              onChange={(e) => handleBriefChange('targetAudience', e.target.value)}
            />
            <Input
              label="톤 & 무드"
              placeholder="예: 밝고 경쾌한, 전문적이고 신뢰감 있는"
              value={brief.tone}
              onChange={(e) => handleBriefChange('tone', e.target.value)}
            />
            <Input
              label="길이 / 분량"
              placeholder="예: 30초, 1분, A4 2페이지"
              value={brief.duration}
              onChange={(e) => handleBriefChange('duration', e.target.value)}
            />
            <Input
              label="희망 납품일"
              type="date"
              value={brief.requestedDueDate}
              onChange={(e) => handleBriefChange('requestedDueDate', e.target.value)}
            />
            <Input
              label="참고 자료 URL"
              placeholder="레퍼런스 링크 (YouTube, 드라이브 등)"
              value={brief.referenceUrl}
              onChange={(e) => handleBriefChange('referenceUrl', e.target.value)}
              containerClassName="sm:col-span-2"
            />
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-slate-700">추가 요청사항</label>
              <textarea
                rows={4}
                placeholder="기타 요청하실 내용이 있으면 자유롭게 입력해 주세요"
                value={brief.additionalInfo}
                onChange={(e) => handleBriefChange('additionalInfo', e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep('type')}>이전</Button>
            <Button
              rightIcon={<ArrowRight className="h-4 w-4" />}
              disabled={!brief.title || !brief.purpose}
              onClick={() => setStep('confirm')}
            >
              다음
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: 제출 확인 */}
      {step === 'confirm' && selectedType && (
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-slate-700">요청 내용 확인</h3>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {[
                { label: '콘텐츠 유형', value: selectedType.label },
                { label: '프로젝트 제목', value: brief.title },
                { label: '제작 목적', value: brief.purpose, wide: true },
                { label: '타겟 대상', value: brief.targetAudience || '-' },
                { label: '톤 & 무드', value: brief.tone || '-' },
                { label: '길이 / 분량', value: brief.duration || '-' },
                { label: '희망 납품일', value: brief.requestedDueDate || '-' },
                { label: '참고 자료', value: brief.referenceUrl || '-', wide: true },
                { label: '추가 요청사항', value: brief.additionalInfo || '-', wide: true },
              ].map(({ label, value, wide }) => (
                <div key={label} className={cn(wide ? 'sm:col-span-2' : '')}>
                  <dt className="text-xs text-slate-400">{label}</dt>
                  <dd className="mt-0.5 text-sm text-slate-800 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            제출 후에는 담당 팀의 검토가 시작됩니다. 추가 정보가 필요한 경우 연락드릴 수 있습니다.
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep('brief')}>이전</Button>
            <Button leftIcon={<Send className="h-4 w-4" />} onClick={handleSubmit}>요청 제출</Button>
          </div>
        </div>
      )}
    </div>
  )
}

