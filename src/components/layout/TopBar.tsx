import { Bell, ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: '어드민',
  manager: '매니저',
  operator: '오퍼레이터',
  org_owner: '오너',
  org_admin: '관리자',
  org_member: '멤버',
  viewer: '뷰어',
}

interface TopBarProps {
  onToggleSidebar: () => void
  sidebarCollapsed: boolean
  notificationCount?: number
}

export function TopBar({ onToggleSidebar, sidebarCollapsed, notificationCount = 0 }: TopBarProps) {
  const { appUser, signOut } = useAuth()
  const navigate = useNavigate()
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const displayName =
    appUser?.userType === 'staff'
      ? appUser.staffUser.full_name
      : appUser?.userType === 'org_user'
        ? appUser.orgUser.full_name
        : '사용자'

  const displayEmail =
    appUser?.userType === 'staff'
      ? appUser.staffUser.email
      : appUser?.userType === 'org_user'
        ? appUser.orgUser.email
        : ''

  const roleLabel =
    appUser?.userType === 'staff'
      ? (ROLE_LABELS[appUser.staffRole] ?? appUser.staffRole)
      : appUser?.userType === 'org_user'
        ? (ROLE_LABELS[appUser.orgRole] ?? appUser.orgRole)
        : ''

  const roleBadgeColor =
    appUser?.userType === 'staff'
      ? 'bg-secondary-100 text-secondary-700'
      : 'bg-primary-100 text-primary-700'

  const handleSignOut = async () => {
    setUserMenuOpen(false)
    await signOut()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm">
      {/* 사이드바 토글 */}
      <button
        type="button"
        onClick={onToggleSidebar}
        className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label={sidebarCollapsed ? '사이드바 펼치기' : '사이드바 접기'}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* 오른쪽 영역 */}
      <div className="flex items-center gap-2">
        {/* 알림 */}
        <button
          type="button"
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label={`알림 ${notificationCount > 0 ? `(${notificationCount}개 미읽음)` : ''}`}
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-500 text-[9px] font-bold text-white">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        {/* 사용자 메뉴 */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            className={cn(
              'flex h-8 items-center gap-2 rounded-lg px-2 text-sm text-slate-700',
              'hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500',
            )}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
              {displayName.charAt(0)}
            </div>
            <span className="max-w-[120px] truncate font-medium">{displayName}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {userMenuOpen && (
            <>
              {/* 오버레이 */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
                aria-hidden="true"
              />
              {/* 드롭다운 */}
              <div className="absolute right-0 top-full z-20 mt-1 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card-hover">
                {/* 프로필 */}
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="truncate text-sm font-medium text-slate-900">{displayName}</p>
                  <p className="truncate text-xs text-slate-500">{displayEmail}</p>
                  {roleLabel && (
                    <span className={cn('mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold', roleBadgeColor)}>
                      {roleLabel}
                    </span>
                  )}
                </div>
                {/* 메뉴 */}
                <div className="py-1">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    프로필 설정
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    계정 설정
                  </button>
                </div>
                <div className="border-t border-slate-100 py-1">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50"
                    onClick={() => { void handleSignOut() }}
                  >
                    <LogOut className="h-4 w-4" />
                    로그아웃
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
