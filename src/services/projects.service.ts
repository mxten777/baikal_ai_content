import { supabase } from '@/lib/supabase'
import { getContentTypeName } from '@/lib/queryKeys'
import type {
  ProjectListItem,
  ProjectFilters,
  ProjectSortOption,
  ClientProjectDetail,
  AdminProjectDetail,
  ClientProjectStats,
  AdminProjectStats,
} from '@/types/api'
import type { UUID } from '@/types/enums'
import type {
  Project,
  ContentRequest,
  ContentOutput,
  ContentVersion,
  File,
  Comment,
  RevisionRequest,
} from '@/types/tables'

// ── Supabase filter builder 타입 alias ────────────────────────────
// supabase.from().select() 이후 체인 가능한 빌더 타입
type FilterBuilder = ReturnType<ReturnType<typeof supabase.from>['select']>

// ── 정렬 적용 헬퍼 ────────────────────────────────────────────────
function applySort(
  query: FilterBuilder,
  sort: ProjectSortOption = 'created_at_desc',
): FilterBuilder {
  switch (sort) {
    case 'created_at_asc':
      return query.order('created_at', { ascending: true })
    case 'due_date_asc':
      return query
        .order('promised_delivery_date', { ascending: true, nullsFirst: false })
        .order('requested_due_date', { ascending: true, nullsFirst: false })
    case 'due_date_desc':
      return query
        .order('promised_delivery_date', { ascending: false, nullsFirst: false })
        .order('requested_due_date', { ascending: false, nullsFirst: false })
    case 'updated_at_desc':
      return query.order('updated_at', { ascending: false })
    case 'status':
      return query.order('status').order('created_at', { ascending: false })
    default: // created_at_desc
      return query.order('created_at', { ascending: false })
  }
}

// ── 필터 적용 헬퍼 ────────────────────────────────────────────────
function applyFilters(
  query: FilterBuilder,
  filters?: ProjectFilters,
): FilterBuilder {
  if (!filters) return query
  if (filters.status?.length) query = query.in('status', filters.status)
  if (filters.content_type_id) query = query.eq('content_type_id', filters.content_type_id)
  if (filters.sla_status) query = query.eq('sla_status', filters.sla_status)
  if (filters.priority) query = query.eq('priority', filters.priority)
  if (filters.organization_id) query = query.eq('organization_id', filters.organization_id)
  if (filters.assignee_id) query = query.eq('primary_assignee_id', filters.assignee_id)
  if (filters.search?.trim()) query = query.ilike('title', `%${filters.search.trim()}%`)
  return query
}

// ── 사용자 이름 일괄 조회 ──────────────────────────────────────────
async function fetchOrgUserNames(ids: UUID[]): Promise<Map<UUID, string>> {
  if (ids.length === 0) return new Map()
  const { data } = await supabase
    .from('organization_users')
    .select('id, full_name')
    .in('id', ids)
  const map = new Map<UUID, string>()
  for (const u of data ?? []) map.set(u.id as UUID, u.full_name as string)
  return map
}

async function fetchStaffNames(ids: UUID[]): Promise<Map<UUID, { name: string; email: string }>> {
  if (ids.length === 0) return new Map()
  const { data } = await supabase
    .from('staff_users')
    .select('id, full_name, email')
    .in('id', ids)
  const map = new Map<UUID, { name: string; email: string }>()
  for (const u of data ?? []) map.set(u.id as UUID, { name: u.full_name as string, email: u.email as string })
  return map
}

async function fetchOrgNames(ids: UUID[]): Promise<Map<UUID, string>> {
  if (ids.length === 0) return new Map()
  const { data } = await supabase
    .from('organizations')
    .select('id, name')
    .in('id', ids)
  const map = new Map<UUID, string>()
  for (const o of data ?? []) map.set(o.id as UUID, o.name as string)
  return map
}

// ═══════════════════════════════════════════════════════════════════
// CLIENT PORTAL — organization_id 강제 필터 (보안 핵심)
// ═══════════════════════════════════════════════════════════════════

export async function getClientProjects(
  organizationId: UUID,
  filters?: ProjectFilters,
  sort?: ProjectSortOption,
): Promise<ProjectListItem[]> {
  let query = supabase
    .from('projects')
    .select('*')
    .eq('organization_id', organizationId)

  query = applyFilters(query, filters)
  query = applySort(query, sort)

  const { data, error } = await query
  if (error) throw error

  const projects = (data ?? []) as Project[]
  const requesterIds = [...new Set(projects.map((p) => p.requester_id))]
  const requesterNames = await fetchOrgUserNames(requesterIds)

  return projects.map((p) => ({
    ...p,
    organization: { id: p.organization_id, name: '', slug: '', logo_url: null },
    content_type: {
      type_code: p.content_type_id,
      type_name: getContentTypeName(p.content_type_id).ko,
      type_name_en: getContentTypeName(p.content_type_id).en,
      icon: null,
    },
    primary_assignee: null, // 클라이언트에게 담당자 노출 안 함
    requester: {
      id: p.requester_id,
      full_name: requesterNames.get(p.requester_id) ?? '',
      avatar_url: null,
    },
  })) as ProjectListItem[]
}

export async function getClientProjectDetail(
  projectId: UUID,
  organizationId: UUID,
): Promise<ClientProjectDetail> {
  // 1. 프로젝트 (organization_id 강제 일치 — 다른 조직 프로젝트 차단)
  const { data: projectData, error: pErr } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('organization_id', organizationId)
    .single()
  if (pErr) throw pErr
  const project = projectData as Project

  const ctName = getContentTypeName(project.content_type_id)

  // 2. 병렬 조회
  const [
    { data: requestData },
    { data: outputsData },
    { data: commentsData },
    { data: revisionsData },
    { data: requesterData },
  ] = await Promise.all([
    supabase.from('content_requests').select('*').eq('project_id', projectId)
      .order('created_at', { ascending: false }).limit(1).maybeSingle() as unknown as Promise<{ data: ContentRequest | null; error: null }>,
    supabase.from('content_outputs').select('*').eq('project_id', projectId)
      .order('output_number', { ascending: true }),
    // 클라이언트 — 내부 댓글 절대 노옶 금지
    supabase.from('comments').select('*').eq('project_id', projectId)
      .eq('is_internal', false).is('deleted_at', null)
      .order('created_at', { ascending: true }),
    supabase.from('revision_requests').select('*').eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabase.from('organization_users').select('full_name, email')
      .eq('id', project.requester_id).single(),
  ])

  const outputs = (outputsData ?? []) as ContentOutput[]
  const outputIds = outputs.map((o) => o.id)

  // 3. 버전 + 파일 (출력물 파일)
  const [{ data: versionsData }, { data: deliverableData }] = await Promise.all([
    outputIds.length > 0
      ? supabase.from('content_versions').select('*')
          .in('output_id', outputIds).order('version_number', { ascending: false })
      : Promise.resolve({ data: [] }),
    // 납품 파일: is_final_deliverable=true
    outputIds.length > 0
      ? supabase.from('content_versions').select('id').in('output_id', outputIds).then(async ({ data: vids }) => {
          if (!vids?.length) return { data: [] }
          return supabase.from('files').select('*')
            .in('content_version_id', vids.map((v) => v.id))
            .eq('is_final_deliverable', true).eq('is_deleted', false)
            .order('created_at', { ascending: false })
        })
      : Promise.resolve({ data: [] }),
  ])

  const versions = (versionsData ?? []) as ContentVersion[]

  // 버전별 파일 매핑
  const versionFileMap = new Map<UUID, File[]>()
  if (versions.length > 0) {
    const { data: vFiles } = await supabase.from('files').select('*')
      .in('content_version_id', versions.map((v) => v.id))
      .eq('is_deleted', false).order('created_at', { ascending: false })
    for (const f of (vFiles ?? []) as File[]) {
      if (!f.content_version_id) continue
      const arr = versionFileMap.get(f.content_version_id) ?? []
      arr.push(f)
      versionFileMap.set(f.content_version_id, arr)
    }
  }

  const outputsWithVersions = outputs.map((o) => ({
    ...o,
    versions: versions
      .filter((v) => v.output_id === o.id)
      .map((v) => ({ ...v, files: versionFileMap.get(v.id) ?? [] })),
  }))

  return {
    project: {
      ...project,
      content_type_name: ctName.ko,
      content_type_name_en: ctName.en,
      requester_name: (requesterData as { full_name: string } | null)?.full_name ?? '',
      requester_email: (requesterData as { email: string } | null)?.email ?? '',
    },
    request: (requestData as ContentRequest | null),
    outputs: outputsWithVersions,
    deliverable_files: ((deliverableData as { data: File[] } | null)?.data ?? deliverableData ?? []) as File[],
    comments: (commentsData ?? []) as Comment[],
    revision_requests: (revisionsData ?? []) as RevisionRequest[],
  }
}

export async function getClientProjectStats(organizationId: UUID): Promise<ClientProjectStats> {
  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [activeRes, reviewRes, monthlyRes, deliveredRes] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .in('status', ['ACCEPTED', 'PLANNING', 'IN_PRODUCTION', 'INTERNAL_REVIEW']),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .in('status', ['CLIENT_REVIEW', 'REVISION_REQUESTED']),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .gte('created_at', firstOfMonth),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .in('status', ['DELIVERED', 'COMPLETED']),
  ])

  return {
    active_count: activeRes.count ?? 0,
    review_count: reviewRes.count ?? 0,
    monthly_count: monthlyRes.count ?? 0,
    delivered_count: deliveredRes.count ?? 0,
  }
}

// ═══════════════════════════════════════════════════════════════════
// ADMIN PORTAL — 전체 프로젝트 조회
// ═══════════════════════════════════════════════════════════════════

export async function getAdminProjects(
  filters?: ProjectFilters,
  sort?: ProjectSortOption,
): Promise<ProjectListItem[]> {
  let query = supabase.from('projects').select('*')
  query = applyFilters(query, filters)
  query = applySort(query, sort)

  const { data, error } = await query
  if (error) throw error

  const projects = (data ?? []) as Project[]
  const requesterIds = [...new Set(projects.map((p) => p.requester_id))]
  const assigneeIds = [...new Set(projects.map((p) => p.primary_assignee_id).filter(Boolean) as UUID[])]
  const orgIds = [...new Set(projects.map((p) => p.organization_id))]

  const [requesterNames, staffMap, orgNames] = await Promise.all([
    fetchOrgUserNames(requesterIds),
    fetchStaffNames(assigneeIds),
    fetchOrgNames(orgIds),
  ])

  return projects.map((p) => ({
    ...p,
    organization: { id: p.organization_id, name: orgNames.get(p.organization_id) ?? '', slug: '', logo_url: null },
    content_type: {
      type_code: p.content_type_id,
      type_name: getContentTypeName(p.content_type_id).ko,
      type_name_en: getContentTypeName(p.content_type_id).en,
      icon: null,
    },
    primary_assignee: p.primary_assignee_id
      ? { id: p.primary_assignee_id, full_name: staffMap.get(p.primary_assignee_id)?.name ?? '', avatar_url: null }
      : null,
    requester: {
      id: p.requester_id,
      full_name: requesterNames.get(p.requester_id) ?? '',
      avatar_url: null,
    },
  })) as ProjectListItem[]
}

export async function getAdminProjectDetail(projectId: UUID): Promise<AdminProjectDetail> {
  const { data: projectData, error: pErr } = await supabase
    .from('projects').select('*').eq('id', projectId).single()
  if (pErr) throw pErr
  const project = projectData as Project

  const ctName = getContentTypeName(project.content_type_id)

  const [
    { data: requestData },
    { data: outputsData },
    { data: commentsData },  // 전체 댓글 포함
    { data: revisionsData },
    { data: activitiesData },
    orgRes,
    requesterRes,
    assigneeRes,
  ] = await Promise.all([
    supabase.from('content_requests').select('*').eq('project_id', projectId)
      .order('created_at', { ascending: false }).limit(1).maybeSingle() as unknown as Promise<{ data: ContentRequest | null; error: null }>,
    supabase.from('content_outputs').select('*').eq('project_id', projectId)
      .order('output_number', { ascending: true }),
    supabase.from('comments').select('*').eq('project_id', projectId)
      .is('deleted_at', null).order('created_at', { ascending: true }),
    supabase.from('revision_requests').select('*').eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabase.from('activity_logs').select('*').eq('project_id', projectId)
      .order('created_at', { ascending: false }).limit(50),
    supabase.from('organizations').select('name').eq('id', project.organization_id).single(),
    supabase.from('organization_users').select('full_name, email').eq('id', project.requester_id).single(),
    project.primary_assignee_id
      ? supabase.from('staff_users').select('full_name, email').eq('id', project.primary_assignee_id).single()
      : Promise.resolve({ data: null }),
  ])

  const outputs = (outputsData ?? []) as ContentOutput[]
  const outputIds = outputs.map((o) => o.id)

  const [{ data: versionsData }, { data: allFilesData }] = await Promise.all([
    outputIds.length > 0
      ? supabase.from('content_versions').select('*')
          .in('output_id', outputIds).order('version_number', { ascending: false })
      : Promise.resolve({ data: [] }),
    outputIds.length > 0
      ? supabase.from('content_versions').select('id').in('output_id', outputIds)
          .then(async ({ data: vids }) => {
            if (!vids?.length) return { data: [] }
            return supabase.from('files').select('*')
              .in('content_version_id', vids.map((v) => v.id))
              .eq('is_deleted', false).order('created_at', { ascending: false })
          })
      : Promise.resolve({ data: [] }),
  ])

  const versions = (versionsData ?? []) as ContentVersion[]
  const allFiles = (allFilesData ?? []) as File[]

  const versionFileMap = new Map<UUID, File[]>()
  for (const f of allFiles) {
    if (!f.content_version_id) continue
    const arr = versionFileMap.get(f.content_version_id) ?? []
    arr.push(f)
    versionFileMap.set(f.content_version_id, arr)
  }

  const outputsWithVersions = outputs.map((o) => ({
    ...o,
    versions: versions
      .filter((v) => v.output_id === o.id)
      .map((v) => ({ ...v, files: versionFileMap.get(v.id) ?? [] })),
  }))

  return {
    project: {
      ...project,
      content_type_name: ctName.ko,
      content_type_name_en: ctName.en,
      organization_name: (orgRes.data as { name: string } | null)?.name ?? '',
      requester_name: (requesterRes.data as { full_name: string } | null)?.full_name ?? '',
      requester_email: (requesterRes.data as { email: string } | null)?.email ?? '',
      assignee_name: (assigneeRes.data as { full_name: string } | null)?.full_name ?? null,
      assignee_email: (assigneeRes.data as { email: string } | null)?.email ?? null,
    },
    request: (requestData as ContentRequest | null),
    outputs: outputsWithVersions,
    all_files: allFiles,
    comments: (commentsData ?? []) as Comment[],
    revision_requests: (revisionsData ?? []) as RevisionRequest[],
    activities: (activitiesData ?? []) as import('@/types/tables').ActivityLog[],
  }
}

export async function getAdminProjectStats(): Promise<AdminProjectStats> {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const [activeRes, queueRes, slaRes, dueRes] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .in('status', ['ACCEPTED', 'PLANNING', 'IN_PRODUCTION', 'INTERNAL_REVIEW', 'CLIENT_REVIEW', 'REVISION_REQUESTED']),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .in('status', ['SUBMITTED', 'PENDING_INFO']),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .in('sla_status', ['OVERDUE', 'DUE_SOON']),
    supabase.from('projects').select('*', { count: 'exact', head: true })
      .lte('promised_delivery_date', todayStr)
      .not('status', 'in', '("DELIVERED","COMPLETED","CANCELLED","ARCHIVED")'),
  ])

  return {
    total_active: activeRes.count ?? 0,
    pending_queue: queueRes.count ?? 0,
    sla_risk: slaRes.count ?? 0,
    due_today: dueRes.count ?? 0,
  }
}
