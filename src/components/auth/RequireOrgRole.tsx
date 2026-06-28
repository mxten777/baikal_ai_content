import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { hasOrgRole } from '@/types/auth'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { ROUTES } from '@/constants/routes'
import type { OrgRole } from '@/types/enums'

interface RequireOrgRoleProps {
  minRole: OrgRole
  children: React.ReactNode
}

export function RequireOrgRole({ minRole, children }: RequireOrgRoleProps) {
  const { appUser, isLoading } = useAuth()

  if (isLoading) {
    return <PageLoader label="권한 확인 중..." />
  }

  if (!appUser || appUser.userType !== 'org_user') {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />
  }

  if (!hasOrgRole(appUser.orgRole, minRole)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />
  }

  return <>{children}</>
}
