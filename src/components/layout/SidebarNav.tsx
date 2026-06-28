import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
  end?: boolean // exact match (NavLink end prop)
}

interface SidebarNavProps {
  items: NavItem[]
  collapsed?: boolean
}

export function SidebarNav({ items, collapsed = false }: SidebarNavProps) {
  return (
    <nav className="flex flex-col gap-0.5 px-2 py-2" aria-label="사이드바 메뉴">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              // Base
              'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1',
              // Default
              'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              // Active
              isActive && 'bg-primary-50 text-primary-700 hover:bg-primary-50 hover:text-primary-700',
              // Collapsed
              collapsed && 'justify-center px-2',
            )
          }
          title={collapsed ? item.label : undefined}
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={cn(
                  'h-5 w-5 flex-shrink-0 transition-colors duration-150',
                  isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600',
                )}
                aria-hidden="true"
              />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={cn(
                        'min-w-[18px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold leading-none',
                        isActive
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-slate-200 text-slate-600',
                      )}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
