export type ScanType = 'email' | 'sms' | 'url' | 'voice' | 'call' | 'opportunity'
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Indicator {
  label: string
  detail: string
  severity: RiskLevel
}

export interface EvidenceSource {
  name: string
  url: string
  purpose: string
}

export interface OpportunityVerification {
  organisationExistence: string
  registrationVerification: string
  governmentAffiliation: string
  internshipListing: string
  evidenceSources: EvidenceSource[]
}

export interface AnalysisResult {
  id: string
  type: ScanType
  input: string
  score: number
  level: RiskLevel
  indicators: Indicator[]
  explanation: string
  recommendation: string
  method: string
  createdAt: string
  transcript?: string
  opportunity?: OpportunityVerification
  performedBy?: string
}
