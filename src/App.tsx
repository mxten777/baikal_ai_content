import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { RequireStaffRole } from '@/components/auth/RequireStaffRole'
import { ROUTES } from '@/constants/routes'

// ── Public ────────────────────────────────────────────────────────
const LoginPage = lazy(() =>
  import('@/portals/public/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const NotFoundPage = lazy(() =>
  import('@/portals/public/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const UnauthorizedPage = lazy(() =>
  import('@/portals/public/pages/UnauthorizedPage').then((m) => ({ default: m.UnauthorizedPage })),
)

// ── Client Portal ─────────────────────────────────────────────────
const PortalLayout = lazy(() =>
  import('@/portals/portal/layout/PortalLayout').then((m) => ({ default: m.PortalLayout })),
)
const PortalDashboardPage = lazy(() =>
  import('@/portals/portal/pages/PortalDashboardPage').then((m) => ({ default: m.PortalDashboardPage })),
)
const PortalProjectsPage = lazy(() =>
  import('@/portals/portal/pages/PortalProjectsPage').then((m) => ({ default: m.PortalProjectsPage })),
)
const PortalNewRequestPage = lazy(() =>
  import('@/portals/portal/pages/PortalNewRequestPage').then((m) => ({ default: m.PortalNewRequestPage })),
)
const PortalRevisionsPage = lazy(() =>
  import('@/portals/portal/pages/PortalRevisionsPage').then((m) => ({ default: m.PortalRevisionsPage })),
)
const PortalDeliverablesPage = lazy(() =>
  import('@/portals/portal/pages/PortalDeliverablesPage').then((m) => ({ default: m.PortalDeliverablesPage })),
)
const PortalNotificationsPage = lazy(() =>
  import('@/portals/portal/pages/PortalNotificationsPage').then((m) => ({ default: m.PortalNotificationsPage })),
)
const PortalOrgSettingsPage = lazy(() =>
  import('@/portals/portal/pages/PortalOrgSettingsPage').then((m) => ({ default: m.PortalOrgSettingsPage })),
)

// ── Admin Portal ──────────────────────────────────────────────────
const AdminLayout = lazy(() =>
  import('@/portals/admin/layout/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminDashboardPage = lazy(() =>
  import('@/portals/admin/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const AdminQueuePage = lazy(() =>
  import('@/portals/admin/pages/AdminQueuePage').then((m) => ({ default: m.AdminQueuePage })),
)
const AdminProjectsPage = lazy(() =>
  import('@/portals/admin/pages/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
)
const AdminProjectDetailPage = lazy(() =>
  import('@/portals/admin/pages/AdminProjectDetailPage').then((m) => ({ default: m.AdminProjectDetailPage })),
)
const AdminOrgsPage = lazy(() =>
  import('@/portals/admin/pages/AdminOrgsPage').then((m) => ({ default: m.AdminOrgsPage })),
)
const AdminRevisionsPage = lazy(() =>
  import('@/portals/admin/pages/AdminRevisionsPage').then((m) => ({ default: m.AdminRevisionsPage })),
)
const AdminFilesPage = lazy(() =>
  import('@/portals/admin/pages/AdminFilesPage').then((m) => ({ default: m.AdminFilesPage })),
)
const AdminPromptTemplatesPage = lazy(() =>
  import('@/portals/admin/pages/AdminPromptTemplatesPage').then((m) => ({ default: m.AdminPromptTemplatesPage })),
)
const AdminStatsPage = lazy(() =>
  import('@/portals/admin/pages/AdminStatsPage').then((m) => ({ default: m.AdminStatsPage })),
)

// ── Super Admin Portal ────────────────────────────────────────────
const SuperLayout = lazy(() =>
  import('@/portals/super/layout/SuperLayout').then((m) => ({ default: m.SuperLayout })),
)
const SuperDashboardPage = lazy(() =>
  import('@/portals/super/pages/SuperDashboardPage').then((m) => ({ default: m.SuperDashboardPage })),
)
const SuperOrgsPage = lazy(() =>
  import('@/portals/super/pages/SuperOrgsPage').then((m) => ({ default: m.SuperOrgsPage })),
)
const SuperPlansPage = lazy(() =>
  import('@/portals/super/pages/SuperPlansPage').then((m) => ({ default: m.SuperPlansPage })),
)
const SuperSubscriptionsPage = lazy(() =>
  import('@/portals/super/pages/SuperSubscriptionsPage').then((m) => ({ default: m.SuperSubscriptionsPage })),
)
const SuperUsagePage = lazy(() =>
  import('@/portals/super/pages/SuperUsagePage').then((m) => ({ default: m.SuperUsagePage })),
)
const SuperStaffPage = lazy(() =>
  import('@/portals/super/pages/SuperStaffPage').then((m) => ({ default: m.SuperStaffPage })),
)
const SuperSettingsPage = lazy(() =>
  import('@/portals/super/pages/SuperSettingsPage').then((m) => ({ default: m.SuperSettingsPage })),
)
const SuperActivityLogsPage = lazy(() =>
  import('@/portals/super/pages/SuperActivityLogsPage').then((m) => ({ default: m.SuperActivityLogsPage })),
)

// ── Suspense 래퍼 헬퍼 ────────────────────────────────────────────
function S({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

// ── 라우터 정의 ───────────────────────────────────────────────────
const router = createBrowserRouter([
  { path: ROUTES.HOME, element: <Navigate to={ROUTES.LOGIN} replace /> },


  // Public
  { path: ROUTES.LOGIN, element: <S><LoginPage /></S> },
  { path: ROUTES.UNAUTHORIZED, element: <S><UnauthorizedPage /></S> },

  // ── Client Portal (/portal) ────────────────────────────────────
  {
    path: ROUTES.PORTAL,
    element: (
      <RequireAuth userType="org_user">
        <S><PortalLayout /></S>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.PORTAL_DASHBOARD} replace /> },
      { path: ROUTES.PORTAL_DASHBOARD, element: <S><PortalDashboardPage /></S> },
      { path: ROUTES.PORTAL_PROJECTS, element: <S><PortalProjectsPage /></S> },
      { path: ROUTES.PORTAL_REQUESTS_NEW, element: <S><PortalNewRequestPage /></S> },
      { path: ROUTES.PORTAL_REVISIONS, element: <S><PortalRevisionsPage /></S> },
      { path: ROUTES.PORTAL_DELIVERABLES, element: <S><PortalDeliverablesPage /></S> },
      { path: ROUTES.PORTAL_NOTIFICATIONS, element: <S><PortalNotificationsPage /></S> },
      { path: ROUTES.PORTAL_SETTINGS_ORG, element: <S><PortalOrgSettingsPage /></S> },
    ],
  },

  // ── Admin Portal (/admin) ──────────────────────────────────────
  {
    path: ROUTES.ADMIN,
    element: (
      <RequireStaffRole minRole="operator">
        <S><AdminLayout /></S>
      </RequireStaffRole>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.ADMIN_DASHBOARD} replace /> },
      { path: ROUTES.ADMIN_DASHBOARD, element: <S><AdminDashboardPage /></S> },
      { path: ROUTES.ADMIN_QUEUE, element: <S><AdminQueuePage /></S> },
      { path: ROUTES.ADMIN_PROJECTS, element: <S><AdminProjectsPage /></S> },
      { path: ROUTES.ADMIN_PROJECT_DETAIL, element: <S><AdminProjectDetailPage /></S> },
      { path: ROUTES.ADMIN_ORGS, element: <S><AdminOrgsPage /></S> },
      { path: ROUTES.ADMIN_REVISIONS, element: <S><AdminRevisionsPage /></S> },
      { path: ROUTES.ADMIN_FILES, element: <S><AdminFilesPage /></S> },
      { path: ROUTES.ADMIN_PROMPT_TEMPLATES, element: <S><AdminPromptTemplatesPage /></S> },
      { path: ROUTES.ADMIN_STATS, element: <S><AdminStatsPage /></S> },
    ],
  },

  // ── Super Admin Portal (/super) ────────────────────────────────
  {
    path: ROUTES.SUPER,
    element: (
      <RequireStaffRole minRole="admin">
        <S><SuperLayout /></S>
      </RequireStaffRole>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.SUPER_DASHBOARD} replace /> },
      { path: ROUTES.SUPER_DASHBOARD, element: <S><SuperDashboardPage /></S> },
      { path: ROUTES.SUPER_ORGS, element: <S><SuperOrgsPage /></S> },
      { path: ROUTES.SUPER_PLANS, element: <S><SuperPlansPage /></S> },
      { path: ROUTES.SUPER_SUBSCRIPTIONS, element: <S><SuperSubscriptionsPage /></S> },
      { path: ROUTES.SUPER_USAGE, element: <S><SuperUsagePage /></S> },
      { path: ROUTES.SUPER_STAFF, element: <S><SuperStaffPage /></S> },
      { path: ROUTES.SUPER_SETTINGS, element: <S><SuperSettingsPage /></S> },
      { path: ROUTES.SUPER_ACTIVITY_LOGS, element: <S><SuperActivityLogsPage /></S> },
    ],
  },

  // 404
  { path: '*', element: <S><NotFoundPage /></S> },
], {
  future: {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error React Router v6 future flag, not yet in types
    v7_startTransition: true,
  },
})

export function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  )
}
