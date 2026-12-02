import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { analyzeContent, analyzeOpportunity } from './engine.js'

const app = express()
const port = Number(process.env.PORT ?? 3001)
const impactUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
const impactServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const communityImpactClient = impactUrl && impactServiceKey
  ? createClient(impactUrl, impactServiceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null
const communityImpactTypes = ['email', 'sms', 'url', 'opportunity'] as const
type CommunityImpactType = typeof communityImpactTypes[number]

async function countSuccessfulAnalysis(requestId: string, type: CommunityImpactType) {
  if (!communityImpactClient) {
    throw new Error('Server-side Supabase counter credentials are not configured.')
  }
  const { data, error } = await communityImpactClient.rpc('increment_community_impact', {
    p_request_id: requestId,
    p_analysis_type: type,
  })
  if (error) throw new Error(`Could not update Community Impact counters: ${error.message}`)
  if (!data?.length) throw new Error('Community Impact counter operation returned no totals.')
  return data[0]
}

async function countResult(requestId: string, type: string) {
  if (!communityImpactTypes.includes(type as CommunityImpactType)) return null
  try {
    console.log('[COMMUNITY IMPACT] Calling Supabase RPC:', type)
    const totals = await countSuccessfulAnalysis(requestId, type as CommunityImpactType)
    return { counted: true, incremented: totals.counted, totals }
  } catch (error) {
    console.error('[COMMUNITY IMPACT ERROR]', error instanceof Error ? error.message : error)
    return {
      counted: false,
      message: 'Analysis succeeded, but its Community Impact count could not be confirmed.',
    }
  }
}

app.disable('x-powered-by')
app.use(helmet())
app.use(express.json({ limit: '16kb' }))
app.use('/api', rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many analysis requests. Please wait a minute and try again.' },
}))

const requestSchema = z.object({
  requestId: z.string().uuid(),
  type: z.enum(['email', 'sms', 'url', 'voice']),
  input: z.string().trim().min(1).max(10_000),
})

const opportunitySchema = z.object({
  requestId: z.string().uuid(),
  message: z.string().trim().min(1).max(10_000),
  organisation: z.string().trim().max(200).optional(),
  officialWebsite: z.string().trim().max(2048).optional(),
  registrationNumber: z.string().trim().max(100).optional(),
  governmentAffiliation: z.string().trim().max(300).optional(),
  applicationUrl: z.string().trim().max(2048).optional(),
})

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', engine: 'heuristics', externalReputation: false })
})

app.post('/api/opportunity/analyze', (request, response) => {
  const parsed = opportunitySchema.safeParse(request.body)
  if (!parsed.success) {
    response.status(400).json({ error: 'Provide a job or internship message and valid optional details.' })
    return
  }
  try {
    const result = analyzeOpportunity(parsed.data)
    void countResult(parsed.data.requestId, 'opportunity').then((communityImpact) => {
      response.json({ result, communityImpact })
    })
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : 'Opportunity analysis failed.' })
  }
})

app.post('/api/analyze', (request, response) => {
  const parsed = requestSchema.safeParse(request.body)
  if (!parsed.success) {
    response.status(400).json({ error: 'Provide a scan type and content within the allowed length.' })
    return
  }
  try {
    const result = analyzeContent(parsed.data.type, parsed.data.input)
    if (parsed.data.type === 'email' || parsed.data.type === 'sms' || parsed.data.type === 'url') {
      void countResult(parsed.data.requestId, parsed.data.type).then((communityImpact) => {
        response.json({ result, communityImpact })
      })
    } else {
      response.json({ result })
    }
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : 'Analysis failed.' })
  }
})

app.listen(port, () => {
  console.log(`THREATNEX API listening on http://localhost:${port}`)
})
