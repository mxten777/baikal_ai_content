import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { resolvePortal } from '@/types/auth'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { ROUTES } from '@/constants/routes'

type UserType = 'staff' | 'org_user' | 'any'

interface RequireAuthProps {
  children: React.ReactNode
  userType?: UserType
}

// 인증 + 사용자 타입 게이트
// userType='any'  → 로그인만 필요
// userType='staff' → 스태프만 허용
// userType='org_user' → 조직 유저만 허용
export function RequireAuth({ children, userType = 'any' }: RequireAuthProps) {
  const { appUser, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <PageLoader label="인증 확인 중..." />
  }

  if (!appUser) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  // 타입 불일치: 자신의 포털로 리다이렉트
  if (userType !== 'any' && appUser.userType !== userType) {
    const correctPortal = resolvePortal(appUser)
    return <Navigate to={correctPortal} replace />
  }

  return <>{children}</>
}
