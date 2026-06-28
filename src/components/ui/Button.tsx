import React from 'react'
import { cn } from '@/lib/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-primary-600 text-white',
    'hover:bg-primary-700 active:bg-primary-800',
    'shadow-sm',
    'focus-visible:ring-primary-500',
    'disabled:bg-primary-300',
  ].join(' '),
  secondary: [
    'bg-secondary-600 text-white',
    'hover:bg-secondary-700 active:bg-secondary-800',
    'shadow-sm',
    'focus-visible:ring-secondary-500',
    'disabled:bg-secondary-300',
  ].join(' '),
  ghost: [
    'bg-transparent text-slate-700',
    'hover:bg-slate-100 active:bg-slate-200',
    'focus-visible:ring-slate-400',
    'disabled:text-slate-400',
  ].join(' '),
  outline: [
    'bg-white text-slate-700 border border-slate-300',
    'hover:bg-slate-50 active:bg-slate-100',
    'shadow-sm',
    'focus-visible:ring-slate-400',
    'disabled:text-slate-400 disabled:bg-slate-50',
  ].join(' '),
  danger: [
    'bg-danger-600 text-white',
    'hover:bg-danger-700 active:bg-danger-800',
    'shadow-sm',
    'focus-visible:ring-danger-500',
    'disabled:bg-danger-300',
  ].join(' '),
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded',
  md: 'h-9 px-4 text-sm gap-2 rounded-md',
  lg: 'h-11 px-5 text-base gap-2 rounded-md',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      className={cn(
        // Base
        'inline-flex items-center justify-center font-medium',
        'transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        // Variant
        variantStyles[variant],
        // Size
        sizeStyles[size],
        // Width
        fullWidth && 'w-full',
        className,
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <svg
          className="h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </button>
  )
}
