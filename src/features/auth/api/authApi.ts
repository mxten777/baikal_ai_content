import { supabase } from '@/lib/supabase'
import type { AppUser, JwtClaims } from '@/types/auth'
import type { StaffUser, OrganizationUser } from '@/types/tables'

// ── JWT claims 읽기 ───────────────────────────────────────────────
// Supabase Auth Hook이 app_metadata에 주입한 claims 읽기
function readJwtClaims(appMetadata: Record<string, unknown>): JwtClaims {
  return {
    user_type: appMetadata['user_type'] as JwtClaims['user_type'],
    staff_role: appMetadata['staff_role'] as JwtClaims['staff_role'],
    org_role: appMetadata['org_role'] as JwtClaims['org_role'],
    organization_id: appMetadata['organization_id'] as JwtClaims['organization_id'],
  }
}

// ── Staff 프로필 조회 ─────────────────────────────────────────────
async function fetchStaffUser(userId: string): Promise<StaffUser | null> {
  const { data, error } = await supabase
    .from('staff_users')
    .select('*')
    .eq('id', userId)
    .eq('is_active', true)
    .is('deleted_at', null)
    .single()

  if (error) return null
  return data as StaffUser
}

// ── Org User 프로필 조회 ──────────────────────────────────────────
async function fetchOrgUser(userId: string): Promise<OrganizationUser | null> {
  const { data, error } = await supabase
    .from('organization_users')
    .select('*')
    .eq('id', userId)
    .eq('is_active', true)
    .is('deleted_at', null)
    .single()

  if (error) return null
  return data as OrganizationUser
}

// ── AppUser 빌드 ─────────────────────────────────────────────────
// 우선순위:
//   1. JWT app_metadata claims (Auth Hook 배포 후)
//   2. DB 직접 조회 (Auth Hook 미배포 시 fallback)
export async function resolveAppUser(
  userId: string,
  appMetadata: Record<string, unknown>,
): Promise<AppUser | null> {
  const claims = readJwtClaims(appMetadata)

  // Case 1: JWT claims 존재 → claims 기반으로 분기
  if (claims.user_type === 'staff') {
    const staffUser = await fetchStaffUser(userId)
    if (!staffUser) return null
    return {
      userType: 'staff',
      staffUser,
      staffRole: claims.staff_role ?? staffUser.staff_role,
    }
  }

  if (claims.user_type === 'org_user') {
    const orgUser = await fetchOrgUser(userId)
    if (!orgUser) return null
    return {
      userType: 'org_user',
      orgUser,
      orgRole: claims.org_role ?? orgUser.org_role,
      organizationId: claims.organization_id ?? orgUser.organization_id,
    }
  }

  // Case 2: JWT claims 없음 → DB 조회 (Auth Hook 미배포 fallback)
  const staffUser = await fetchStaffUser(userId)
  if (staffUser) {
    return {
      userType: 'staff',
      staffUser,
      staffRole: staffUser.staff_role,
    }
  }

  const orgUser = await fetchOrgUser(userId)
  if (orgUser) {
    return {
      userType: 'org_user',
      orgUser,
      orgRole: orgUser.org_role,
      organizationId: orgUser.organization_id,
    }
  }

  return null
}

// ── 로그인 ────────────────────────────────────────────────────────
export async function signInWithEmail(
  email: string,
  password: string,
): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

// ── 로그아웃 ──────────────────────────────────────────────────────
export async function signOutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
