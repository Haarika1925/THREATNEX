import { supabase } from './supabase'

export interface CommunityImpactTotals {
  total_analyses: number
  email_analyses: number
  sms_analyses: number
  url_analyses: number
  opportunity_analyses: number
}

export async function getCommunityImpact(): Promise<CommunityImpactTotals> {
  if (!supabase) throw new Error('Community Impact is unavailable because Supabase is not configured.')
  const { data, error } = await supabase
    .from('community_impact_counters')
    .select('total_analyses, email_analyses, sms_analyses, url_analyses, opportunity_analyses')
    .eq('id', true)
    .single()
  if (error) throw new Error(`Could not load Community Impact totals: ${error.message}`)
  return {
    total_analyses: Number(data.total_analyses),
    email_analyses: Number(data.email_analyses),
    sms_analyses: Number(data.sms_analyses),
    url_analyses: Number(data.url_analyses),
    opportunity_analyses: Number(data.opportunity_analyses),
  }
}
