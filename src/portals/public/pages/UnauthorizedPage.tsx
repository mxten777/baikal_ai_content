import { Link, useNavigate } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { resolvePortal } from '@/types/auth'
import { ROUTES } from '@/constants/routes'

export function UnauthorizedPage() {
  const { appUser } = useAuth()
  const navigate = useNavigate()
  const homeTarget = appUser ? resolvePortal(appUser) : ROUTES.LOGIN

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6">
      <Logo size="md" className="mb-12" />
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger-100">
          <ShieldOff className="h-8 w-8 text-danger-500" />
        </div>
        <p className="text-5xl font-bold text-slate-200">403</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-800">
          접근 권한이 없습니다
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          이 페이지에 접근할 수 있는 권한이 없습니다.
          <br />
          필요한 경우 관리자에게 문의해 주세요.
        </p>
        <div className="mt-8 flex gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>
            이전 페이지
          </Button>
          <Link
            to={homeTarget}
            className="inline-flex items-center justify-center h-9 px-4 text-sm font-medium rounded-md bg-primary-600 text-white hover:bg-primary-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500"
          >
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  )
}
