import type { StaffUser, OrganizationUser } from './tables'
import type { StaffRole, OrgRole, UUID } from './enums'

// ── JWT Custom Claims (Supabase Auth Hook으로 주입) ──────────────
// auth.users.app_metadata에 저장 → session.user.app_metadata로 접근
export interface JwtClaims {
  user_type?: 'staff' | 'org_user'
  staff_role?: StaffRole
  org_role?: OrgRole
  organization_id?: UUID
}

// ── AppUser Discriminated Union ──────────────────────────────────
// 두 트랙(Staff / Org)을 명확하게 분리
export type AppUser =
  | {
      userType: 'staff'
      staffUser: StaffUser
      staffRole: StaffRole
    }
  | {
      userType: 'org_user'
      orgUser: OrganizationUser
      orgRole: OrgRole
      organizationId: UUID
    }

// ── 포털 타입 ────────────────────────────────────────────────────
export type PortalType = 'super' | 'admin' | 'portal'

// ── 포털 분기 결정 (라우트 경로 반환) ────────────────────────────
export function resolvePortal(user: AppUser): string {
  if (user.userType === 'org_user') return '/portal/dashboard'
  if (user.staffRole === 'super_admin' || user.staffRole === 'admin') return '/super/dashboard'
  return '/admin/dashboard'
}

// ── Staff 역할 계층 비교 ─────────────────────────────────────────
const STAFF_ROLE_ORDER: Record<StaffRole, number> = {
  operator: 1,
  manager: 2,
  admin: 3,
  super_admin: 4,
}

export function hasStaffRole(userRole: StaffRole, minRequired: StaffRole): boolean {
  return STAFF_ROLE_ORDER[userRole] >= STAFF_ROLE_ORDER[minRequired]
}

// ── Org 역할 계층 비교 ────────────────────────────────────────────
const ORG_ROLE_ORDER: Record<OrgRole, number> = {
  viewer: 1,
  org_member: 2,
  org_admin: 3,
  org_owner: 4,
}

export function hasOrgRole(userRole: OrgRole, minRequired: OrgRole): boolean {
  return ORG_ROLE_ORDER[userRole] >= ORG_ROLE_ORDER[minRequired]
}

// ── AuthContext Value 인터페이스 ─────────────────────────────────
export interface AuthContextValue {
  appUser: AppUser | null
  isLoading: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  // Convenience getters
  isStaff: boolean
  isOrgUser: boolean
  staffRole: StaffRole | null
  orgRole: OrgRole | null
  organizationId: UUID | null
}
