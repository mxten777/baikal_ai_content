import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { hasStaffRole } from '@/types/auth'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { ROUTES } from '@/constants/routes'
import type { StaffRole } from '@/types/enums'

interface RequireStaffRoleProps {
  minRole: StaffRole
  children: React.ReactNode
}

export function RequireStaffRole({ minRole, children }: RequireStaffRoleProps) {
  const { appUser, isLoading } = useAuth()

  if (isLoading) {
    return <PageLoader label="권한 확인 중..." />
  }

  if (!appUser || appUser.userType !== 'staff') {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />
  }

  if (!hasStaffRole(appUser.staffRole, minRole)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />
  }

  return <>{children}</>
}
