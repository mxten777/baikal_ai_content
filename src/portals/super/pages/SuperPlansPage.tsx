import { useState } from 'react'
import { CheckCircle2, XCircle, LayoutGrid } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { Badge } from '@/components/ui/StatusBadge'
import { SUPER_MOCK_PLANS } from '@/mock/super.mock'
import { cn } from '@/lib/cn'

const PLAN_ACCENT: Record<string, string> = {
  Starter: 'border-slate-200',
  Business: 'border-primary-400',
  Enterprise: 'border-secondary-400',
  'Free Trial': 'border-slate-200',
}

function PlanCard({ plan }: { plan: typeof SUPER_MOCK_PLANS[number] }) {
  const [active, setActive] = useState(plan.isActive)
  return (
    <div className={cn('rounded-xl border-2 bg-white p-5 flex flex-col gap-4 relative', PLAN_ACCENT[plan.name] ?? 'border-slate-200', !active && 'opacity-60')}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-800">{plan.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{plan.subscriberCount}개 조직 구독 중</p>
        </div>
        <button
          onClick={() => setActive((v) => !v)}
          className={cn(
            'flex items-center gap-1 text-xs px-2 py-1 rounded-full border font-medium transition-colors',
            active
              ? 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
              : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100',
          )}
        >
          {active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
          {active ? '활성' : '비활성'}
        </button>
      </div>

      {/* 가격 */}
      <div className="border-t border-b border-slate-100 py-3 flex gap-6">
        <div>
          <p className="text-[11px] text-slate-400 mb-0.5">월 결제</p>
          <p className="text-lg font-bold text-slate-800">
            {plan.priceMonthly === 0 ? '무료' : `₩${plan.priceMonthly.toLocaleString()}`}
          </p>
        </div>
        {plan.priceAnnual > 0 && (
          <div>
            <p className="text-[11px] text-slate-400 mb-0.5">연간 결제</p>
            <p className="text-lg font-bold text-slate-800">₩{plan.priceAnnual.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* 한도 */}
      <div className="grid grid-cols-2 gap-y-2 gap-x-4">
        {[
          { label: '월 요청', value: plan.requestLimit >= 9999 ? '무제한' : `${plan.requestLimit}회` },
          { label: '스토리지', value: `${plan.storageGB}GB` },
          { label: '사용자', value: plan.maxUsers >= 9999 ? '무제한' : `${plan.maxUsers}명` },
          { label: '수정 횟수', value: plan.maxRevisions >= 9999 ? '무제한' : `${plan.maxRevisions}회` },
        ].map(({ label, value }) => (
          <div key={label}>
            <p className="text-[11px] text-slate-400">{label}</p>
            <p className="text-sm font-semibold text-slate-700">{value}</p>
          </div>
        ))}
      </div>

      {/* 기능 */}
      <ul className="flex flex-col gap-1">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-1.5 text-xs text-slate-600">
            <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-green-500" />
            {f}
          </li>
        ))}
      </ul>

      {!active && (
        <Badge label="비활성" color="slate" size="sm" />
      )}
    </div>
  )
}

export function SuperPlansPage() {
  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '슈퍼 어드민' }, { label: '요금제 관리' }]} />
      <PageHeader
        title="요금제 관리"
        subtitle="플랫폼 구독 요금제를 관리합니다"
      />

      {/* 요약 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {SUPER_MOCK_PLANS.filter((p) => p.isActive).map((plan) => (
          <DataCard key={plan.id} title={plan.name}>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-slate-800">{plan.subscriberCount}</span>
              <span className="text-sm text-slate-500 mb-0.5">개 구독</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              ₩{plan.priceMonthly === 0 ? '무료' : plan.priceMonthly.toLocaleString()}/월
            </p>
          </DataCard>
        ))}
      </div>

      {/* 요금제 카드 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUPER_MOCK_PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>

      <p className="text-xs text-slate-400 text-center">
        <LayoutGrid className="inline h-3.5 w-3.5 mr-1 align-text-bottom" />
        요금제 변경 사항은 Supabase 연결 후 실제 반영됩니다
      </p>
    </div>
  )
}

