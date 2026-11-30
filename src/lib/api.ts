import type { AnalysisResult, ScanType } from '../types'

export interface OpportunityRequest {
  message: string
  organisation?: string
  officialWebsite?: string
  registrationNumber?: string
  governmentAffiliation?: string
  applicationUrl?: string
}

export async function analyze(type: ScanType, input: string): Promise<AnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, input }),
  })
  const payload = await response.json() as { result?: AnalysisResult; error?: string }
  if (!response.ok || !payload.result) throw new Error(payload.error ?? 'Analysis service is unavailable.')
  return payload.result
}

export async function analyzeOpportunity(input: OpportunityRequest): Promise<AnalysisResult> {
  const response = await fetch('/api/opportunity/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const payload = await response.json() as { result?: AnalysisResult; error?: string }
  if (!response.ok || !payload.result) throw new Error(payload.error ?? 'Opportunity analysis service is unavailable.')
  return payload.result
}
