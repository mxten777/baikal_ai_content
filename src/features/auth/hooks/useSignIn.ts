import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'

interface SignInParams {
  email: string
  password: string
}

export function useSignIn() {
  const { signIn } = useAuth()

  return useMutation({
    mutationFn: async ({ email, password }: SignInParams) => {
      await signIn(email, password)
    },
    onSuccess: () => {
      toast.success('로그인되었습니다')
    },
    onError: (error: Error) => {
      const msg = error.message.includes('Invalid login credentials')
        ? '이메일 또는 비밀번호가 올바르지 않습니다'
        : error.message.includes('Email not confirmed')
          ? '이메일 인증이 필요합니다. 이메일을 확인해 주세요.'
          : '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.'
      toast.error(msg)
    },
  })
}


