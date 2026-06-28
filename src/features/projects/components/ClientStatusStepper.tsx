import { cn } from '@/lib/cn'
import { Check } from 'lucide-react'
import { toClientStatus, type ClientProjectStatus } from '@/lib/projectStatus'
import type { ProjectStatus } from '@/types/enums'

interface ClientStatusStepperProps {
  status: ProjectStatus
  className?: string
}

const STEPS: { id: ClientProjectStatus; label: string; description: string }[] = [
  { id: 'RECEIVED', label: '요청 접수', description: '검토 및 기획 중' },
  { id: 'IN_PROGRESS', label: '제작 진행', description: '콘텐츠 제작 중' },
  { id: 'REVIEW', label: '검토 및 수정', description: '검토 / 수정 대기' },
  { id: 'DONE', label: '완료', description: '납품 완료' },
]

export function ClientStatusStepper({ status, className }: ClientStatusStepperProps) {
  const clientInfo = toClientStatus(status)
  const currentStep = clientInfo.step - 1 // 0-indexed

  return (
    <div className={cn('flex items-start gap-0', className)}>
      {STEPS.map((step, idx) => {
        const isDone = idx < currentStep
        const isActive = idx === currentStep
        const isFuture = idx > currentStep

        return (
          <div key={step.id} className="flex flex-1 flex-col items-center">
            {/* 연결선 + 원 */}
            <div className="flex w-full items-center">
              {/* 왼쪽 선 */}
              {idx > 0 && (
                <div
                  className={cn(
                    'h-0.5 flex-1 transition-colors duration-300',
                    isDone || isActive ? 'bg-primary-500' : 'bg-slate-200',
                  )}
                />
              )}
              {/* 원 */}
              <div
                className={cn(
                  'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300',
                  isDone && 'bg-primary-500 text-white',
                  isActive && 'bg-primary-600 text-white ring-4 ring-primary-100',
                  isFuture && 'bg-slate-100 text-slate-400',
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>
              {/* 오른쪽 선 */}
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    'h-0.5 flex-1 transition-colors duration-300',
                    isDone ? 'bg-primary-500' : 'bg-slate-200',
                  )}
                />
              )}
            </div>
            {/* 레이블 */}
            <div className="mt-2 text-center">
              <p
                className={cn(
                  'text-xs font-medium',
                  isActive ? 'text-primary-700' : isDone ? 'text-slate-600' : 'text-slate-400',
                )}
              >
                {step.label}
              </p>
              {isActive && (
                <p className="mt-0.5 text-[10px] text-slate-500">{step.description}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
