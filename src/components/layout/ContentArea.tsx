import { cn } from '@/lib/cn'

interface ContentAreaProps {
  children: React.ReactNode
  className?: string
  narrow?: boolean // 좁은 폼 레이아웃용
}

export function ContentArea({ children, className, narrow = false }: ContentAreaProps) {
  return (
    <main
      className={cn(
        'flex-1 overflow-y-auto bg-slate-50',
        className,
      )}
    >
      <div
        className={cn(
          'mx-auto px-6 py-6',
          narrow ? 'max-w-2xl' : 'max-w-7xl',
        )}
      >
        {children}
      </div>
    </main>
  )
}
