import type { AnalysisResult } from '../types'
import { supabase } from './supabase'

const PAGE_SIZE = 1000
const TEAM_WORKSPACE_ID = '00000000-0000-4000-8000-000000000001'

interface HistoryRow {
  id: string
  user_id: string
  scan_type: AnalysisResult['type']
  input_excerpt: string
  score: number
  level: AnalysisResult['level']
  indicators: AnalysisResult['indicators']
  explanation: string
  recommendation: string
  method: string
  created_at: string
  transcript: string | null
}

async function getWorkspaceId(userId: string): Promise<string | null> {
  if (!supabase) throw new Error('Shared history is unavailable because Supabase is not configured.')
  const { data, error } = await supabase
    .from('team_memberships')
    .select('workspace_id')
    .eq('user_id', userId)
    .eq('workspace_id', TEAM_WORKSPACE_ID)
    .maybeSingle()
  if (error) throw new Error(`Could not verify team membership: ${error.message}`)
  return data?.workspace_id ?? null
}

async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null
  const { data: { session }, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw new Error(`Could not check your authentication session: ${sessionError.message}`)
  if (!session) return null

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw new Error(`Could not verify your signed-in account: ${error.message}`)
  if (!user) throw new Error('Could not verify your signed-in account: Supabase returned no user for an active session.')
  return user.id
}

export async function getHistorySnapshot(): Promise<{ analyses: AnalysisResult[]; shared: boolean; authenticated: boolean }> {
  if (!supabase) return { analyses: [], shared: false, authenticated: false }
  const userId = await getCurrentUserId()
  if (!userId) return { analyses: [], shared: false, authenticated: false }
  const workspaceId = await getWorkspaceId(userId)
  const rows: HistoryRow[] = []

  for (let offset = 0; ; offset += PAGE_SIZE) {
    let query = supabase
      .from('scan_history')
      .select('id, user_id, scan_type, input_excerpt, score, level, indicators, explanation, recommendation, method, created_at, transcript')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
    if (workspaceId) {
      query = query.or(`workspace_id.eq.${workspaceId},and(user_id.eq.${userId},workspace_id.is.null)`)
    } else {
      query = query.eq('user_id', userId).is('workspace_id', null)
    }
    const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1)
    if (error) throw new Error(`Could not load account history: ${error.message}`)
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE_SIZE) break
  }

  const userIds = [...new Set(rows.map((row) => row.user_id))]
  const { data: profiles, error: profileError } = userIds.length
    ? await supabase.from('profiles').select('id, display_name').in('id', userIds)
    : { data: [], error: null }
  if (profileError) throw new Error(`Could not load team member names: ${profileError.message}`)
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]))

  const analyses = rows.map((row) => ({
    id: row.id,
    type: row.scan_type,
    input: row.input_excerpt,
    score: row.score,
    level: row.level,
    indicators: row.indicators,
    explanation: row.explanation,
    recommendation: row.recommendation,
    method: row.method,
    createdAt: row.created_at,
    transcript: row.transcript ?? undefined,
    performedBy: names.get(row.user_id) || `Team member ${row.user_id.slice(0, 8)}`,
  }))
  return { analyses, shared: Boolean(workspaceId), authenticated: true }
}

export async function saveAnalysis(result: AnalysisResult): Promise<boolean> {
  if (!supabase) return false
  const userId = await getCurrentUserId()
  if (!userId) return false
  const workspaceId = await getWorkspaceId(userId)
  const { error } = await supabase.from('scan_history').upsert({
    id: result.id,
    user_id: userId,
    workspace_id: workspaceId,
    scan_type: result.type,
    input_excerpt: result.input.slice(0, 400),
    score: result.score,
    level: result.level,
    indicators: result.indicators,
    explanation: result.explanation,
    recommendation: result.recommendation,
    method: result.method,
    transcript: result.transcript ?? null,
    created_at: result.createdAt,
  }, { onConflict: 'id', ignoreDuplicates: true })
  if (error) throw new Error(`Analysis completed, but Supabase history could not be saved: ${error.message}`)
  return true
}
