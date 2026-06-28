import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Alert } from '@/components/ui/Alert'
import { useSignIn } from '../hooks/useSignIn'
import { ROUTES } from '@/constants/routes'

// ── 유효성 스키마 ──────────────────────────────────────────────────
const loginSchema = z.object({
  email: z
    .string()
    .min(1, '이메일을 입력해 주세요')
    .email('유효한 이메일 주소를 입력해 주세요'),
  password: z
    .string()
    .min(1, '비밀번호를 입력해 주세요')
    .min(8, '비밀번호는 최소 8자 이상입니다'),
  rememberMe: z.boolean(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const { mutate: signIn, isPending, error } = useSignIn()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmit = (data: LoginFormData) => {
    signIn({ email: data.email, password: data.password })
  }

  return (
    <form
      onSubmit={(e) => { void handleSubmit(onSubmit)(e) }}
      className="flex flex-col gap-5"
      noValidate
    >
      {/* 이메일 */}
      <Input
        label="이메일"
        type="email"
        placeholder="name@company.com"
        autoComplete="email"
        autoFocus
        required
        leftIcon={<Mail className="h-4 w-4" />}
        error={errors.email?.message}
        {...register('email')}
      />

      {/* 비밀번호 */}
      <div>
        <PasswordInput
          label="비밀번호"
          placeholder="••••••••"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="mt-1.5 flex justify-end">
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs text-primary-600 hover:text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
          >
            비밀번호를 잊으셨나요?
          </Link>
        </div>
      </div>

      {/* 로그인 유지 */}
      <label className="flex cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          {...register('rememberMe')}
        />
        <span className="text-sm text-slate-600">로그인 상태 유지</span>
      </label>

      {/* 에러 메시지 (네트워크/서버 오류) */}
      {error && !isPending && (
        <Alert type="error">
          {(error as Error).message.includes('Invalid login credentials')
            ? '이메일 또는 비밀번호가 올바르지 않습니다'
            : '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.'}
        </Alert>
      )}

      {/* 제출 */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isPending}
        fullWidth
      >
        로그인
      </Button>
    </form>
  )
}
