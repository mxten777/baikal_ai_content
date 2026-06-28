import React from 'react'
import { cn } from '@/lib/cn'

type CardVariant = 'default' | 'bordered' | 'elevated'

interface CardProps {
  variant?: CardVariant
  className?: string
  children: React.ReactNode
  as?: React.ElementType
}

interface CardSectionProps {
  className?: string
  children: React.ReactNode
}

const variantStyles: Record<CardVariant, string> = {
  default: 'bg-white rounded-xl shadow-card border border-slate-100',
  bordered: 'bg-white rounded-xl border border-slate-200',
  elevated: 'bg-white rounded-xl shadow-card-hover border border-slate-100',
}

export function Card({ variant = 'default', className, children, as: As = 'div' }: CardProps) {
  return (
    <As className={cn(variantStyles[variant], className)}>
      {children}
    </As>
  )
}

function CardHeader({ className, children }: CardSectionProps) {
  return (
    <div className={cn('px-6 py-4 border-b border-slate-100', className)}>
      {children}
    </div>
  )
}

function CardBody({ className, children }: CardSectionProps) {
  return (
    <div className={cn('px-6 py-5', className)}>
      {children}
    </div>
  )
}

function CardFooter({ className, children }: CardSectionProps) {
  return (
    <div className={cn('px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-xl', className)}>
      {children}
    </div>
  )
}

Card.Header = CardHeader
Card.Body = CardBody
Card.Footer = CardFooter
