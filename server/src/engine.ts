import { randomUUID } from 'node:crypto'

export type ScanType = 'email' | 'sms' | 'url' | 'voice' | 'opportunity'
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'
type Indicator = { label: string; detail: string; severity: RiskLevel }

const patterns: Array<{ label: string; detail: string; regex: RegExp; weight: number }> = [
  { label: 'Credential or OTP request', detail: 'Requests for passwords, PINs, or one-time codes are a common account takeover tactic.', regex: /(?:otp|one[\s-]?time (?:password|code)|verification code|password|passcode|pin|ಒಟಿಪಿ|ಪಾಸ್ವರ್ಡ್|ಪಿನ್|ओटीपी|पासवर्ड|पिन)/i, weight: 28 },
  { label: 'Urgent or threatening language', detail: 'Pressure to act immediately or threats of suspension can bypass careful review.', regex: /(?:urgent|immediately|act now|within \d+ hours?|suspended|suspension|blocked|final warning|expire[sd]? today|ತಕ್ಷಣ|ಅವಸರ|ಅಡಗ|अभी|तुरंत|अंतिम चेतावनी)/i, weight: 19 },
  { label: 'Payment or money transfer request', detail: 'Unexpected requests to transfer money or make a payment can indicate financial fraud.', regex: /(?:transfer|wire|send money|payment|pay now|bank details|refund fee|processing fee|registration fee|application fee|pay to register|ಪಾವತಿ|ಶುಲ್ಕ|ಖಾತೆ ವಿವರ|भुगतान|शुल्क|रजिस्ट्रेशन फीस|बैंक विवरण)/i, weight: 23 },
  { label: 'Prize or lottery claim', detail: 'Unexpected prizes that require fees or personal details are a frequent scam pattern.', regex: /(?:you(?:'|’)ve won|winner|lottery|prize|claim your reward|congratulations|पुरस्कार|लॉटरी|ನಗದು ಬಹುಮಾನ)/i, weight: 20 },
  { label: 'Impersonation or authority claim', detail: 'Messages claiming to be from a bank, government, or support team can be used to build false trust.', regex: /(?:bank|government|tax department|police|customer support|security team|official notice|ministry|msme|udyam|aicte|ugc|ಸರ್ಕಾರ್|ಸರ್ಕಾರಿ|सरकार|मंत्रालय|एमएसएमई|यूजीसी)/i, weight: 14 },
  { label: 'Personal information request', detail: 'Requests for Aadhaar, PAN, identity documents, bank details or other sensitive information should be independently verified.', regex: /(?:national id|social security|account number|card number|date of birth|personal information|aadhaar|pan card|bank account|identity document|ಆಧಾರ್|ಪ್ಯಾನ್|ಜೀವನಾತ್ಮಾ|आधार|पैन|बैंक खाता)/i, weight: 18 },
  { label: 'Suspicious or shortened link', detail: 'Shortened links obscure their final destination. Avoid opening unexpected links.', regex: /(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly)/i, weight: 18 },
  { label: 'Remote access or secrecy request', detail: 'Requests to install remote access software or keep a transaction secret are high-risk behaviors.', regex: /(?:remote access|anydesk|teamviewer|do not tell|keep this secret|share your screen|ಯಾವುದನ್ನೂ ಹೇಳಬೇಡಿ|रहस्य)/i, weight: 24 },
  { label: 'Recruitment or internship offer', detail: 'The message uses recruitment or internship wording; evaluate it together with fees, urgency and verification evidence.', regex: /(?:internship|job offer|recruitment|placement|hiring|work from home|wfh|stipend|guaranteed job|guaranteed placement|ಇಂಟರ್ನ್‌ಶಿಪ್|ಉದ್ಯೋಗ|ಹುದ್ದೆ|ಭರ್ತಿ|घर बैठे|इंटर्नशिप|नौकरी|रोजगार|भर्ती|वर्क फ्रॉम होम|वजीफा)/i, weight: 16 },
  { label: 'Fee-based recruitment or training', detail: 'A fee for registration, training, certification or placement may indicate a fraudulent recruitment scheme.', regex: /(?:registration (?:fee|charge)|application (?:fee|charge)|training fee|certification fee|security deposit|refundable deposit|pay for (?:offer|certificate)|ನೋಂದಣಿ ಶುಲ್ಕ|प्रशिक्षण शुल्क|सुरक्षा जमा|प्रमाणपत्र शुल्क)/i, weight: 25 },
  { label: 'Guaranteed selection or unrealistic earnings', detail: 'Guaranteed jobs, selection or unusually high earnings with little work are common recruitment scams.', regex: /(?:guaranteed(?: selection| placement| job| income)?|100% (?:selection|placement)|unlimited earning|earn \d+[kK]? (?:per|a) (?:day|week|month)|huge stipend|easy money|ಖಚಿತ ಆಯ್ಕೆ|गारंटीड|100% चयन|गारंटीड नौकरी|आसान पैसा)/i, weight: 24 },
  { label: 'Unofficial recruitment channel', detail: 'Recruitment conducted only through personal messaging accounts or unofficial forms lacks independent accountability.', regex: /(?:whatsapp only|telegram|personal account|dm (?:me|now)|direct message|google form|apply on whatsapp|ವಾಟ್ಸಾಪ್ ಮೂಲಕ|व्हाट्सऐप पर|व्यक्तिगत अकाउंट)/i, weight: 17 },
  { label: 'Scholarship or education scheme claim', detail: 'An unexpected scholarship or education grant may be impersonating a government or institution scheme.', regex: /(?:scholarship|education scheme|government scheme|grant offer|स्कॉलरशिप|छात्रवृत्ति|शिक्षा योजना|ಸ್ಕಾಲರ್‌ಶಿಪ್|ಶೈಕ್ಷಣಿಕ ಯೋಜನೆ)/i, weight: 18 },
]

function urlIndicators(raw: string): Indicator[] {
  const findings: Indicator[] = []
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new Error('Enter a valid URL including its protocol, such as https://example.com.')
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only http and https URLs can be analyzed.')
  const hostname = url.hostname.toLowerCase()
  const bareHost = hostname.replace(/^www\./, '')
  if (url.protocol === 'http:') findings.push({ label: 'Unencrypted HTTP connection', detail: 'This URL uses HTTP rather than HTTPS. Information exchanged with the site may not be encrypted.', severity: 'MEDIUM' })
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')) findings.push({ label: 'IP address used as hostname', detail: 'The link points directly to an IP address rather than a recognizable domain.', severity: 'HIGH' })
  if (hostname.split('.').length > 4) findings.push({ label: 'Unusually nested subdomains', detail: 'Multiple subdomain levels can obscure the domain that actually controls this link.', severity: 'MEDIUM' })
  if (hostname.includes('xn--')) findings.push({ label: 'Internationalized domain encoding', detail: 'Punycode can represent lookalike characters in domain names. Verify the destination carefully.', severity: 'MEDIUM' })
  if (/@/.test(url.href.split('/').slice(0, 3).join('/'))) findings.push({ label: 'Misleading user information', detail: 'The URL includes an @ symbol in its authority section, which can disguise the actual destination.', severity: 'HIGH' })
  if (bareHost.split('.').length === 2 && bareHost.split('.')[0].length > 22) findings.push({ label: 'Unusually long domain name', detail: 'Long domain labels can be used to imitate trusted organizations or hide the real domain.', severity: 'MEDIUM' })
  if (/\b(?:login|verify|secure|account|update|banking|wallet|confirm)\b/i.test(`${hostname}${url.pathname}`)) findings.push({ label: 'Account-action wording in URL', detail: 'The URL contains account or verification terms. This is not proof of malicious activity, but warrants caution.', severity: 'MEDIUM' })
  if (hostname.split('.').length >= 3 && /\b(?:paypal|microsoft|apple|google|amazon|bank|gov)\b/i.test(hostname.split('.').slice(0, -2).join('.'))) findings.push({ label: 'Brand name in subdomain', detail: 'A familiar brand name appears before the registrable domain; it may not belong to that brand.', severity: 'HIGH' })
  return findings
}

export type VerificationStatus = 'Verified through official source' | 'Partially verified' | 'Unable to verify' | 'Conflicting information found' | 'Requires manual verification'

export interface EvidenceSource { name: string; url: string; purpose: string }
export interface OpportunityInput {
  message: string
  organisation?: string
  officialWebsite?: string
  registrationNumber?: string
  governmentAffiliation?: string
  applicationUrl?: string
}

export function analyzeOpportunity(input: OpportunityInput) {
  if (!input.message.trim()) throw new Error('Enter the internship or job offer message to analyze.')
  if (input.message.length > 10000) throw new Error('Input exceeds the maximum allowed length.')

  const text = input.message
  const textIndicators = patterns.filter((pattern) => pattern.regex.test(text)).map((pattern) => ({
    label: pattern.label,
    detail: pattern.detail,
    severity: (pattern.weight >= 28 ? 'HIGH' : 'MEDIUM') as RiskLevel,
  }))
  const verifiedFields = [input.organisation, input.officialWebsite, input.registrationNumber, input.governmentAffiliation, input.applicationUrl].filter(Boolean).length
  const recruitmentContext = /(?:internship|job|recruitment|hiring|placement|stipend|इंटर्नशिप|नौकरी|इंटर्न್|ಉದ್ಯೋಗ|intern)/i.test(text)
  const feeContext = /(?:fee|payment|deposit|pay|शुल्क|भुगतान|शुल्क|ಪಾವತಿ|ಶುಲ್ಕ)/i.test(text)
  if (recruitmentContext && feeContext) {
    textIndicators.push({ label: 'Recruitment offer combined with payment demand', detail: 'The message combines an opportunity or placement claim with a payment request. This combination warrants caution and independent verification.', severity: 'HIGH' })
  }

  const weights = textIndicators.reduce((total, item) => total + (item.severity === 'HIGH' ? 28 : 15), 0)
  const score = Math.min(100, weights + (verifiedFields === 0 ? 8 : 0))
  const level: RiskLevel = score >= 55 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW'

  const evidence: EvidenceSource[] = [
    { name: 'Ministry of Corporate Affairs', url: 'https://www.mca.gov.in/', purpose: 'Verify company or LLP master data and registration existence.' },
    { name: 'Udyam Registration Portal', url: 'https://udyamregistration.gov.in/', purpose: 'Manually verify a claimed MSME/Udyam registration.' },
    { name: 'AICTE National Internship Portal', url: 'https://internship.aicte-india.org/', purpose: 'Independently locate a claimed internship or participating organisation.' },
  ]

  const existenceStatus: VerificationStatus = input.registrationNumber || input.organisation
    ? 'Requires manual verification'
    : 'Unable to verify'
  const registrationStatus: VerificationStatus = input.registrationNumber
    ? 'Requires manual verification'
    : 'Unable to verify'
  const governmentStatus: VerificationStatus = input.governmentAffiliation
    ? 'Requires manual verification'
    : 'Unable to verify'
  const listingStatus: VerificationStatus = 'Requires manual verification'

  const explanation = textIndicators.length
    ? `Found ${textIndicators.length} recruitment-related or social-engineering signal${textIndicators.length === 1 ? '' : 's'}; no external registry or AI result has been fabricated.`
    : 'No strong recruitment-related patterns matched. Official existence and offer authenticity still require independent verification.'
  const recommendation = level === 'HIGH'
    ? 'Do not pay fees or submit Aadhaar, PAN or bank details. Verify the organisation through its official website, MCA/Udyam records and your college placement cell before proceeding.'
    : level === 'MEDIUM'
      ? 'Pause and independently verify the organisation, registration number and offer through official sources. Do not rely on logos or screenshots as proof.'
      : 'The message has few matching indicators, but an internship should still be verified through the organisation and placement cell before sharing documents or money.'

  return {
    id: randomUUID(),
    type: 'opportunity' as ScanType,
    input: text,
    score,
    level,
    indicators: textIndicators,
    explanation,
    recommendation,
    method: 'TRANSPARENT RECRUITMENT HEURISTICS · OFFICIAL-SOURCE MANUAL VERIFICATION',
    createdAt: new Date().toISOString(),
    opportunity: {
      organisationExistence: existenceStatus,
      registrationVerification: registrationStatus,
      governmentAffiliation: governmentStatus,
      internshipListing: listingStatus,
      evidenceSources: evidence,
    },
  }
}

export function analyzeContent(type: ScanType, rawInput: string) {
  const input = rawInput.trim()
  if (!input) throw new Error('Enter content to analyze.')
  if (input.length > (type === 'url' ? 2048 : 10000)) throw new Error('Input exceeds the maximum allowed length.')
  let indicators: Indicator[]
  if (type === 'url') {
    indicators = urlIndicators(input)
  } else {
    indicators = patterns.filter((pattern) => pattern.regex.test(input)).map((pattern) => ({
      label: pattern.label,
      detail: pattern.detail,
      severity: pattern.weight >= 23 ? 'HIGH' : 'MEDIUM',
    }))
    if (/https?:\/\/[^\s]+/i.test(input) && !indicators.some((item) => item.label === 'Suspicious or shortened link')) {
      const links = input.match(/https?:\/\/[^\s]+/ig) ?? []
      for (const link of links) {
        try {
          const parsed = new URL(link)
          if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(parsed.hostname) || parsed.hostname.includes('xn--')) {
            indicators.push({ label: 'Unusual link destination', detail: 'A link uses an IP address or encoded domain. Verify its destination independently.', severity: 'HIGH' })
            break
          }
        } catch { /* Invalid embedded links remain covered by surrounding message indicators. */ }
      }
    }
  }
  const weights = indicators.reduce((total, item) => {
    const matched = patterns.find((pattern) => pattern.label === item.label)
    return total + (matched?.weight ?? (item.severity === 'HIGH' ? 28 : 15))
  }, 0)
  const score = Math.min(100, weights)
  const level: RiskLevel = score >= 55 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW'
  const explanation = indicators.length
    ? `Found ${indicators.length} signal${indicators.length === 1 ? '' : 's'} commonly associated with suspicious content. These heuristic matches are not proof of fraud.`
    : 'No strong suspicious patterns matched the checks used in this scan. This does not guarantee the content is safe.'
  const recommendation = level === 'HIGH'
    ? 'Do not click links, reply, share codes, or send money. Verify the request using the organization’s official app or a trusted contact method.'
    : level === 'MEDIUM'
      ? 'Pause before responding. Verify the sender and destination independently; never share passwords or one-time codes.'
      : 'No strong signals were found, but stay cautious. Confirm unexpected requests through a trusted channel.'
  return {
    id: randomUUID(),
    type,
    input,
    score,
    level,
    indicators,
    explanation,
    recommendation,
    method: type === 'url' ? 'URL STRUCTURE HEURISTICS · NO REPUTATION API' : 'TRANSPARENT TEXT HEURISTICS',
    createdAt: new Date().toISOString(),
  }
}
