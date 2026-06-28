// 라우트 경로 상수 — 매직 스트링 방지

export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  UNAUTHORIZED: '/unauthorized',

  // Client Portal
  PORTAL: '/portal',
  PORTAL_DASHBOARD: '/portal/dashboard',
  PORTAL_PROJECTS: '/portal/projects',
  PORTAL_PROJECT_DETAIL: '/portal/projects/:id',
  PORTAL_REQUESTS_NEW: '/portal/requests/new',
  PORTAL_REQUESTS_DRAFTS: '/portal/requests/drafts',
  PORTAL_REVISIONS: '/portal/revisions',
  PORTAL_DELIVERABLES: '/portal/deliverables',
  PORTAL_ARCHIVE: '/portal/archive',
  PORTAL_TEAM: '/portal/team',
  PORTAL_USAGE: '/portal/usage',
  PORTAL_NOTIFICATIONS: '/portal/notifications',
  PORTAL_SETTINGS_PROFILE: '/portal/settings/profile',
  PORTAL_SETTINGS_SECURITY: '/portal/settings/security',
  PORTAL_SETTINGS_NOTIFICATIONS: '/portal/settings/notifications',
  PORTAL_SETTINGS_ORG: '/portal/settings/org',

  // Admin Portal
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_QUEUE: '/admin/queue',
  ADMIN_PROJECTS: '/admin/projects',
  ADMIN_PROJECT_DETAIL: '/admin/projects/:id',
  ADMIN_ORGS: '/admin/organizations',
  ADMIN_ORG_DETAIL: '/admin/organizations/:id',
  ADMIN_REVISIONS: '/admin/revisions',
  ADMIN_FILES: '/admin/files',
  ADMIN_PROMPT_TEMPLATES: '/admin/prompt-templates',
  ADMIN_STATS: '/admin/stats',
  ADMIN_NOTIFICATIONS: '/admin/notifications',

  // Super Admin Portal
  SUPER: '/super',
  SUPER_DASHBOARD: '/super/dashboard',
  SUPER_ORGS: '/super/organizations',
  SUPER_ORG_DETAIL: '/super/organizations/:id',
  SUPER_PLANS: '/super/plans',
  SUPER_SUBSCRIPTIONS: '/super/subscriptions',
  SUPER_USAGE: '/super/usage',
  SUPER_STAFF: '/super/staff',
  SUPER_SETTINGS: '/super/settings',
  SUPER_ACTIVITY_LOGS: '/super/activity-logs',
  SUPER_PROMPT_TEMPLATES: '/super/prompt-templates',
} as const

// 동적 경로 생성 헬퍼
export const buildRoute = {
  portalProject: (id: string) => `/portal/projects/${id}`,
  adminProject: (id: string) => `/admin/projects/${id}`,
  adminOrg: (id: string) => `/admin/organizations/${id}`,
  superOrg: (id: string) => `/super/organizations/${id}`,
}
