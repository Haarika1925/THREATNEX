
import { supabase } from './supabase'

export interface AdminUserActivity {
  registered_user_count: number
  profile_id: string
  display_name: string | null
  registered_at: string
  analysis_count: number
  last_analysis_at: string | null
}

export async function isTeamAdmin(): Promise<boolean> {
  if (!supabase) return false

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError || !session) return false

  const { data, error } = await supabase.rpc('is_team_admin')

  if (error) {
    throw new Error(`Could not verify administrator access: ${error.message}`)
  }

  return data === true
}

export async function getAdminUserActivity(): Promise<AdminUserActivity[]> {
  if (!supabase) {
    throw new Error(
      'Administrator activity is unavailable because Supabase is not configured.',
    )
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError || !session) {
    throw new Error('Please sign in to view administrator activity.')
  }

  const { data, error } = await supabase.rpc('get_admin_user_activity')

  if (error) {
    throw new Error(`Could not load administrator activity: ${error.message}`)
  }

  return (data ?? []) as AdminUserActivity[]
}
