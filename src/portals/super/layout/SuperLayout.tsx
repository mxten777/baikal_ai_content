import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  FileText,
  BarChart3,
  Users,
  Settings,
  ScrollText,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { ContentArea } from '@/components/layout/ContentArea'
import type { NavItem } from '@/components/layout/SidebarNav'
import { ROUTES } from '@/constants/routes'

const NAV_ITEMS: NavItem[] = [
  { label: '전체 대시보드', to: ROUTES.SUPER_DASHBOARD, icon: LayoutDashboard, end: true },
  { label: '조직 관리', to: ROUTES.SUPER_ORGS, icon: Building2 },
  { label: '요금제 관리', to: ROUTES.SUPER_PLANS, icon: CreditCard },
  { label: '구독 관리', to: ROUTES.SUPER_SUBSCRIPTIONS, icon: FileText },
  { label: '사용량 관리', to: ROUTES.SUPER_USAGE, icon: BarChart3 },
  { label: 'Staff 관리', to: ROUTES.SUPER_STAFF, icon: Users },
  { label: '시스템 설정', to: ROUTES.SUPER_SETTINGS, icon: Settings },
  { label: '감사 로그', to: ROUTES.SUPER_ACTIVITY_LOGS, icon: ScrollText },
]

export function SuperLayout() {
  return (
    <AppShell navItems={NAV_ITEMS}>
      <ContentArea>
        <Outlet />
      </ContentArea>
    </AppShell>
  )
}
