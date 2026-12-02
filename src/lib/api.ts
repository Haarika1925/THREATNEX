import type { AnalysisResult, ScanType } from '../types'
import type { CommunityImpactTotals } from './communityImpact'

interface CommunityImpactResponse {
  counted: boolean
  totals?: CommunityImpactTotals & { counted?: boolean }
  message?: string
}

function publishCommunityImpact(response?: CommunityImpactResponse) {
  if (!response || typeof window === 'undefined') return
  if (!response.counted) {
    window.dispatchEvent(new CustomEvent('threatnex:community-impact-error', {
      detail: response.message ?? 'Community Impact totals could not be updated.',
    }))
    return
  }
  window.dispatchEvent(new CustomEvent('threatnex:community-impact-updated'))
}

export interface OpportunityRequest {
  message: string
  organisation?: string
  officialWebsite?: string
  registrationNumber?: string
  governmentAffiliation?: string
  applicationUrl?: string
}

export async function analyze(type: ScanType, input: string): Promise<AnalysisResult> {
  const requestId = crypto.randomUUID()
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestId, type, input }),
  })
  const payload = await response.json() as { result?: AnalysisResult; error?: string; communityImpact?: CommunityImpactResponse }
  if (!response.ok || !payload.result) throw new Error(payload.error ?? 'Analysis service is unavailable.')
  if (type === 'email' || type === 'sms' || type === 'url') publishCommunityImpact(payload.communityImpact)
  return payload.result
}

export async function analyzeOpportunity(input: OpportunityRequest): Promise<AnalysisResult> {
  const requestId = crypto.randomUUID()
  const response = await fetch('/api/opportunity/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, requestId }),
  })
  const payload = await response.json() as { result?: AnalysisResult; error?: string; communityImpact?: CommunityImpactResponse }
  if (!response.ok || !payload.result) throw new Error(payload.error ?? 'Opportunity analysis service is unavailable.')
  publishCommunityImpact(payload.communityImpact)
  return payload.result
}
