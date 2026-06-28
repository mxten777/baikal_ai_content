import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { useAuth } from '@/hooks/useAuth'
import { resolvePortal } from '@/types/auth'
import { ROUTES } from '@/constants/routes'

export function NotFoundPage() {
  const { appUser } = useAuth()
  const homeTarget = appUser ? resolvePortal(appUser) : ROUTES.LOGIN

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6">
      <Logo size="md" className="mb-12" />
      <div className="text-center">
        <p className="text-7xl font-bold text-slate-200">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-800">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
        </p>
        <div className="mt-8">
          <Link
            to={homeTarget}
            className="inline-flex items-center justify-center h-9 px-4 text-sm font-medium rounded-md bg-primary-600 text-white hover:bg-primary-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  )
}
