import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input, type InputProps } from './Input'

type PasswordInputProps = Omit<InputProps, 'type' | 'rightIcon'>

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (props, ref) => {
    const [visible, setVisible] = useState(false)

    return (
      <Input
        {...props}
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightIcon={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="pointer-events-auto text-slate-400 hover:text-slate-600 focus:outline-none"
            aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}
            tabIndex={-1}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      />
    )
  },
)

PasswordInput.displayName = 'PasswordInput'
