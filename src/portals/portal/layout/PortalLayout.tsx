import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  PlusCircle,
  RotateCcw,
  PackageOpen,
  Bell,
  Building2,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { ContentArea } from '@/components/layout/ContentArea'
import type { NavItem } from '@/components/layout/SidebarNav'
import { ROUTES } from '@/constants/routes'

const NAV_ITEMS: NavItem[] = [
  { label: '대시보드', to: ROUTES.PORTAL_DASHBOARD, icon: LayoutDashboard, end: true },
  { label: '프로젝트', to: ROUTES.PORTAL_PROJECTS, icon: FolderKanban },
  { label: '새 요청', to: ROUTES.PORTAL_REQUESTS_NEW, icon: PlusCircle },
  { label: '수정 요청', to: ROUTES.PORTAL_REVISIONS, icon: RotateCcw },
  { label: '납품함', to: ROUTES.PORTAL_DELIVERABLES, icon: PackageOpen },
  { label: '알림', to: ROUTES.PORTAL_NOTIFICATIONS, icon: Bell },
  { label: '조직 설정', to: ROUTES.PORTAL_SETTINGS_ORG, icon: Building2 },
]

export function PortalLayout() {
  return (
    <AppShell navItems={NAV_ITEMS}>
      <ContentArea>
        <Outlet />
      </ContentArea>
    </AppShell>
  )
}
