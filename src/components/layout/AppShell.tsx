import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Logo } from '@/components/common/Logo'
import { SidebarNav, type NavItem } from './SidebarNav'
import { TopBar } from './TopBar'

interface AppShellProps {
  navItems: NavItem[]
  children: React.ReactNode
  notificationCount?: number
}

export function AppShell({ navItems, children, notificationCount = 0 }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* 사이드바 */}
      <aside
        className={cn(
          'flex flex-shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200',
          collapsed ? 'w-[60px]' : 'w-[220px]',
        )}
      >
        {/* 로고 영역 */}
        <div
          className={cn(
            'flex h-14 flex-shrink-0 items-center border-b border-slate-100 px-4',
            collapsed && 'justify-center px-2',
          )}
        >
          <Logo size="sm" variant={collapsed ? 'mark' : 'full'} />
        </div>

        {/* 네비게이션 */}
        <div className="flex-1 overflow-y-auto">
          <SidebarNav items={navItems} collapsed={collapsed} />
        </div>

        {/* 하단 버전 */}
        {!collapsed && (
          <div className="border-t border-slate-100 px-4 py-3">
            <p className="text-[10px] text-slate-400">Sprint 1-2 / dev</p>
          </div>
        )}
      </aside>

      {/* 메인 영역 */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar
          onToggleSidebar={() => setCollapsed((v) => !v)}
          sidebarCollapsed={collapsed}
          notificationCount={notificationCount}
        />
        {children}
      </div>
    </div>
  )
}
