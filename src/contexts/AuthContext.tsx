import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { supabase } from '@/lib/supabase'
import { resolveAppUser, signInWithEmail, signOutUser } from '@/features/auth/api/authApi'
import type { AppUser, AuthContextValue } from '@/types/auth'
import type { StaffRole, OrgRole, UUID } from '@/types/enums'

// ── 개발용 Mock 계정 ─────────────────────────────────────────────
const DEV_MOCK_USERS: Record<string, AppUser> = {
  'admin@test.com': {
    userType: 'staff',
    staffRole: 'admin',
    staffUser: {
      id: 'mock-admin-001' as UUID,
      email: 'admin@test.com',
      full_name: '관리자 (Mock)',
      avatar_url: null,
      staff_role: 'admin',
      specialty_types: [],
      phone: null,
      timezone: 'Asia/Seoul',
      is_active: true,
      mfa_enabled: false,
      last_login_at: null,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  'super@test.com': {
    userType: 'staff',
    staffRole: 'super_admin',
    staffUser: {
      id: 'mock-super-001' as UUID,
      email: 'super@test.com',
      full_name: '슈퍼관리자 (Mock)',
      avatar_url: null,
      staff_role: 'super_admin',
      specialty_types: [],
      phone: null,
      timezone: 'Asia/Seoul',
      is_active: true,
      mfa_enabled: false,
      last_login_at: null,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  'client@test.com': {
    userType: 'org_user',
    orgRole: 'org_owner',
    organizationId: 'mock-org-001' as UUID,
    orgUser: {
      id: 'mock-client-001' as UUID,
      organization_id: 'mock-org-001' as UUID,
      email: 'client@test.com',
      full_name: '클라이언트 (Mock)',
      avatar_url: null,
      org_role: 'org_owner',
      invited_by: null,
      invited_by_type: null,
      invited_at: null,
      joined_at: null,
      is_active: true,
      last_login_at: null,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  'operator@test.com': {
    userType: 'staff',
    staffRole: 'operator',
    staffUser: {
      id: 'mock-operator-001' as UUID,
      email: 'operator@test.com',
      full_name: '오퍼레이터 (Mock)',
      avatar_url: null,
      staff_role: 'operator',
      specialty_types: [],
      phone: null,
      timezone: 'Asia/Seoul',
      is_active: true,
      mfa_enabled: false,
      last_login_at: null,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
}
const DEV_MOCK_PASSWORD = 'test1234'

// ── Context 생성 ──────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null)

// ── Provider ──────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [appUser, setAppUser] = useState<AppUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // 세션에서 AppUser 초기화
  const initUser = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        setAppUser(null)
        return
      }

      const resolved = await resolveAppUser(
        session.user.id,
        session.user.app_metadata as Record<string, unknown>,
      )
      setAppUser(resolved)
    } catch (err) {
      console.error('Auth init error:', err)
      setAppUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Auth 상태 변경 구독
  useEffect(() => {
    void initUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setAppUser(null)
        setIsLoading(false)
        return
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setIsLoading(true)
        try {
          const resolved = await resolveAppUser(
            session.user.id,
            session.user.app_metadata as Record<string, unknown>,
          )
          setAppUser(resolved)
        } catch (err) {
          console.error('Auth state change error:', err)
          setAppUser(null)
        } finally {
          setIsLoading(false)
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [initUser])

  // 로그인
  const signIn = useCallback(async (email: string, password: string) => {
    // 개발용 mock 로그인 우회
    const mockUser = DEV_MOCK_USERS[email.toLowerCase()]
    if (mockUser && password === DEV_MOCK_PASSWORD) {
      setAppUser(mockUser)
      return
    }

    setIsLoading(true)
    try {
      await signInWithEmail(email, password)
      // onAuthStateChange가 자동으로 appUser를 설정
    } catch (err) {
      setIsLoading(false)
      throw err
    }
  }, [])

  // 로그아웃
  const signOut = useCallback(async () => {
    await signOutUser()
    setAppUser(null)
  }, [])

  // Convenience getters (memoized)
  const value = useMemo<AuthContextValue>(() => {
    const isStaff = appUser?.userType === 'staff'
    const isOrgUser = appUser?.userType === 'org_user'

    const staffRole: StaffRole | null = isStaff ? appUser.staffRole : null
    const orgRole: OrgRole | null = isOrgUser ? appUser.orgRole : null
    const organizationId: UUID | null = isOrgUser ? appUser.organizationId : null

    return {
      appUser,
      isLoading,
      isAuthenticated: appUser !== null,
      signIn,
      signOut,
      isStaff,
      isOrgUser,
      staffRole,
      orgRole,
      organizationId,
    }
  }, [appUser, isLoading, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ── Hook ──────────────────────────────────────────────────────────
export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuthContext must be used within <AuthProvider>')
  }
  return ctx
}
