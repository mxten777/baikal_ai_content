import { useState } from 'react'
import { Bell, Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PORTAL_MOCK_NOTIFICATIONS, type MockNotification } from '@/mock/portal.mock'
import { cn } from '@/lib/cn'

const TYPE_CONFIG: Record<MockNotification['type'], { icon: React.ElementType; color: string; dot: string }> = {
  info: { icon: Info, color: 'text-blue-500', dot: 'bg-blue-400' },
  success: { icon: CheckCircle2, color: 'text-green-500', dot: 'bg-green-400' },
  warning: { icon: AlertTriangle, color: 'text-amber-500', dot: 'bg-amber-400' },
  error: { icon: XCircle, color: 'text-red-500', dot: 'bg-red-400' },
}

export function PortalNotificationsPage() {
  const [notifications, setNotifications] = useState(PORTAL_MOCK_NOTIFICATIONS)

  const unreadCount = notifications.filter((n) => !n.read).length

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n))
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <Breadcrumb items={[{ label: '클라이언트 포털' }, { label: '알림' }]} />

      <PageHeader
        title="알림"
        subtitle={unreadCount > 0 ? `미읽음 ${unreadCount}건` : '모든 알림을 읽었습니다'}
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" onClick={markAllRead}>전체 읽음 처리</Button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState title="알림이 없습니다" icon={Bell} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {notifications.map((n) => {
              const cfg = TYPE_CONFIG[n.type]
              const Icon = cfg.icon
              return (
                <li
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={cn(
                    'flex cursor-pointer items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50',
                    !n.read && 'bg-blue-50/40',
                  )}
                >
                  <div className={cn('mt-0.5 flex-shrink-0', cfg.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={cn('text-sm font-medium', n.read ? 'text-slate-700' : 'text-slate-900')}>{n.title}</p>
                      {!n.read && (
                        <span className={cn('h-1.5 w-1.5 flex-shrink-0 rounded-full', cfg.dot)} />
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500">{n.body}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(n.createdAt).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

