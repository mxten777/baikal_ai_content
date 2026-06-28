import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogoWhite } from '@/components/common/Logo'
import { LoginForm } from '@/features/auth/components/LoginForm'
import { useAuth } from '@/hooks/useAuth'
import { resolvePortal } from '@/types/auth'
import { PageLoader } from '@/components/ui/LoadingSpinner'

export function LoginPage() {
  const { appUser, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // 이미 로그인된 경우 포털로 리다이렉트
  useEffect(() => {
    if (!isLoading && appUser) {
      const from = (location.state as { from?: Location } | null)?.from?.pathname
      const target = from ?? resolvePortal(appUser)
      navigate(target, { replace: true })
    }
  }, [appUser, isLoading, navigate, location.state])

  if (isLoading) {
    return <PageLoader label="로딩 중..." />
  }

  return (
    <div className="flex min-h-screen">
      {/* 왼쪽 — 브랜드 패널 */}
      <div className="hidden lg:flex lg:w-[48%] flex-col justify-between bg-gradient-to-br from-slate-900 via-primary-950 to-primary-900 p-12">
        {/* 로고 */}
        <LogoWhite size="md" />

        {/* 중앙 카피 */}
        <div className="flex flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
              AI로 완성하는<br />
              <span className="text-primary-300">프리미엄 콘텐츠</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              음악, 보이스, 스크립트까지—<br />
              브랜드에 맞는 AI 콘텐츠를 빠르고 정확하게 제작합니다.
            </p>
          </motion.div>

          {/* 서비스 특징 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="flex flex-col gap-3"
          >
            {[
              '14단계 체계적인 제작 워크플로우',
              '실시간 진행 현황 및 피드백',
              '기업 맞춤형 플랜 및 사용량 관리',
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2.5 text-sm text-white/70">
                <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-500/30">
                  <svg className="h-3 w-3 text-primary-300" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                    <path d="M9.7 3.3a1 1 0 00-1.4 0L5 6.6 3.7 5.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4a1 1 0 000-1.4z" />
                  </svg>
                </div>
                {feature}
              </div>
            ))}
          </motion.div>
        </div>

        {/* 하단 카피 */}
        <p className="text-xs text-white/30">
          © {new Date().getFullYear()} BAIKAL AI. All rights reserved.
        </p>
      </div>

      {/* 오른쪽 — 로그인 폼 */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-12">
        {/* 모바일 로고 */}
        <div className="mb-8 lg:hidden">
          <LogoWhite size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">로그인</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              계정에 로그인하여 서비스를 시작하세요
            </p>
          </div>

          <LoginForm />

          <p className="mt-6 text-center text-xs text-slate-400">
            로그인에 문제가 있으신가요?{' '}
            <a
              href="mailto:support@baikal.ai"
              className="text-primary-600 hover:underline"
            >
              고객지원 문의
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
