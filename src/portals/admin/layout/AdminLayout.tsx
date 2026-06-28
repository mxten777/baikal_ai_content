import { Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  Building2,
  RotateCcw,
  HardDrive,
  Sparkles,
  BarChart3,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { ContentArea } from '@/components/layout/ContentArea'
import type { NavItem } from '@/components/layout/SidebarNav'
import { ROUTES } from '@/constants/routes'

const NAV_ITEMS: NavItem[] = [
  { label: '운영 대시보드', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard, end: true },
  { label: '작업 큐', to: ROUTES.ADMIN_QUEUE, icon: ListTodo },
  { label: '프로젝트 관리', to: ROUTES.ADMIN_PROJECTS, icon: FolderKanban },
  { label: '고객사 관리', to: ROUTES.ADMIN_ORGS, icon: Building2 },
  { label: '수정 요청', to: ROUTES.ADMIN_REVISIONS, icon: RotateCcw },
  { label: '파일/납품 관리', to: ROUTES.ADMIN_FILES, icon: HardDrive },
  { label: '프롬프트 템플릿', to: ROUTES.ADMIN_PROMPT_TEMPLATES, icon: Sparkles },
  { label: '운영 통계', to: ROUTES.ADMIN_STATS, icon: BarChart3 },
]

export function AdminLayout() {
  return (
    <AppShell navItems={NAV_ITEMS}>
      <ContentArea>
        <Outlet />
      </ContentArea>
    </AppShell>
  )
}
