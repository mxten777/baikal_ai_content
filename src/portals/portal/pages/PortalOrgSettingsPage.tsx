import { Building2, Users, CreditCard, Bell } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DataCard } from '@/components/ui/DataCard'
import { useAuthContext } from '@/contexts/AuthContext'

function OrgInfoCard() {
  return (
    <DataCard title="조직 정보" subtitle="조직의 기본 정보입니다">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { label: '조직명', value: '스타트업 코리아' },
          { label: '구독 플랜', value: 'Business' },
          { label: '월 요청 한도', value: '30건' },
          { label: '사용된 요청', value: '7건 / 30건' },
          { label: '구독 만료일', value: '2026-12-31' },
          { label: '담당 매니저', value: '이지훈' },
        ].map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs text-slate-400">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </DataCard>
  )
}

const MENU_ITEMS = [
  { icon: Building2, label: '조직 정보 수정', description: '회사명, 연락처, 로고 변경' },
  { icon: Users, label: '팀 멤버 관리', description: '멤버 초대, 역할 변경, 제거' },
  { icon: CreditCard, label: '구독 & 결제', description: '플랜 변경, 결제 내역' },
  { icon: Bell, label: '알림 설정', description: '이메일, 슬랙 알림 설정' },
]

export function PortalOrgSettingsPage() {
  const { orgRole } = useAuthContext()
  const canEdit = orgRole === 'org_owner' || orgRole === 'org_admin'

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '조직 설정' }]} />

      <PageHeader title="조직 설정" subtitle="조직 정보와 팀 멤버를 관리하세요" />

      <OrgInfoCard />

      <DataCard title="설정 메뉴" noPadding>
        <ul className="divide-y divide-slate-100">
          {MENU_ITEMS.map(({ icon: Icon, label, description }) => (
            <li
              key={label}
              className="flex items-center gap-4 px-5 py-4 opacity-60"
            >
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <Icon className="h-4 w-4 text-slate-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{label}</p>
                <p className="text-xs text-slate-500">{description}</p>
              </div>
              {!canEdit && (
                <span className="text-xs text-slate-400">권한 없음</span>
              )}
            </li>
          ))}
        </ul>
      </DataCard>
    </div>
  )
}

