import { useState } from 'react'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CircleAlert, LoaderCircle, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import RiskBadge from '../components/RiskBadge'
import { analyzeOpportunity } from '../lib/api'
import { saveAnalysis } from '../lib/history'
import type { AnalysisResult } from '../types'

export default function OpportunityShield({ onSaved }: { onSaved: () => void }) {
  const { t } = useTranslation()
  const [message, setMessage] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [officialWebsite, setOfficialWebsite] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [governmentAffiliation, setGovernmentAffiliation] = useState('')
  const [applicationUrl, setApplicationUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [pendingSave, setPendingSave] = useState<AnalysisResult | null>(null)

  async function retrySave() {
    if (!pendingSave) return
    setLoading(true)
    setError('')
    try {
      const saved = await saveAnalysis(pendingSave)
      setPendingSave(null)
      if (saved) onSaved()
      else setNotice(t('temporaryResult'))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The completed analysis could not be saved.')
    } finally {
      setLoading(false)
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (loading) return
    if (pendingSave) { await retrySave(); return }
    setError('')
    setNotice('')
    setLoading(true)
    setResult(null)
    try {
      const analysis = await analyzeOpportunity({ message, organisation, officialWebsite, registrationNumber, governmentAffiliation, applicationUrl })
      setResult(analysis)
      try {
        const saved = await saveAnalysis(analysis)
        if (saved) onSaved()
        else setNotice(t('temporaryResult'))
      } catch (reason) {
        setPendingSave(analysis)
        setError(reason instanceof Error ? reason.message : 'Analysis completed, but it could not be saved to shared history.')
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Opportunity analysis could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  const opportunity = result?.opportunity
  return <div className="page-stack">
    <section className="welcome-row"><div><Link to="/" className="back-link"><ArrowLeft size={14} /> {t('overview')}</Link><div className="eyebrow"><span className="eyebrow-line" /> OPPORTUNITYSHIELD</div><h1>{t('opportunityTitle')}</h1><p className="page-subtitle">{t('opportunitySubtitle')}</p></div><div className="module-title-icon"><BriefcaseBusiness size={22} /></div></section>
    <div className="analysis-layout">
      <form className="panel analyzer-panel" onSubmit={submit}>
        <div className="panel-heading"><div><h3>{t('opportunityMessage')}</h3><p>Paste the recruitment message and add any details you know.</p></div><span className="secure-label"><ShieldCheck size={13} /> PRIVATE</span></div>
        <textarea className="analysis-textarea" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="We are hiring…" maxLength={10000} rows={8} required />
        <details className="optional-details">
          <summary>Optional offer details <span>If known — not required</span></summary>
          <div className="opportunity-fields">
            <label>{t('organisation')}<input value={organisation} onChange={(event) => setOrganisation(event.target.value)} maxLength={200} /></label>
            <label>{t('officialWebsite')}<input value={officialWebsite} onChange={(event) => setOfficialWebsite(event.target.value)} maxLength={2048} placeholder="https://" /></label>
            <label>{t('registrationNumber')}<input value={registrationNumber} onChange={(event) => setRegistrationNumber(event.target.value)} maxLength={100} /></label>
            <label>{t('governmentAffiliation')}<input value={governmentAffiliation} onChange={(event) => setGovernmentAffiliation(event.target.value)} maxLength={300} /></label>
            <label>{t('applicationUrl')}<input value={applicationUrl} onChange={(event) => setApplicationUrl(event.target.value)} maxLength={2048} placeholder="https://" /></label>
          </div>
        </details>
        {error && <div className="form-error" role="alert"><CircleAlert size={16} />{error}</div>}
        {notice && <div className="auth-message" role="status">{notice}</div>}
        <div className="analyzer-actions"><button className="button button-primary" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={16} /> Analyzing…</> : pendingSave ? <>Retry saving result <ArrowRight size={16} /></> : <>{t('analyseOpportunity')} <ArrowRight size={16} /></>}</button><button type="button" className="button button-quiet" onClick={() => { setMessage(''); setOrganisation(''); setOfficialWebsite(''); setRegistrationNumber(''); setGovernmentAffiliation(''); setApplicationUrl(''); setResult(null); setPendingSave(null); setError(''); setNotice('') }}>{t('clear')}</button></div>
      </form>
      <aside className="panel guidance-panel"><div className="guidance-icon"><ShieldCheck size={20} /></div><h3>Safe verification</h3><p>{t('manualNotice')}</p><div className="guidance-rule" /><div className="guidance-point"><span>01</span><p><strong>MCA / Udyam</strong><br />Check legal registration separately.</p></div><div className="guidance-point"><span>02</span><p><strong>AICTE portal</strong><br />Check whether the internship is independently listed.</p></div><div className="guidance-point"><span>03</span><p><strong>Never pay</strong><br />Do not pay or submit sensitive documents without independent verification.</p></div></aside>
    </div>
    {result && <section className="panel result-panel" aria-live="polite">
      <div className="result-header"><div><div className="eyebrow"><span className="eyebrow-line" /> {t('analysisComplete')}</div><h2>{t('threatAssessment')}</h2></div><RiskBadge level={result.level} /></div>
      <div className="result-main"><div className={`score-ring score-${result.level.toLowerCase()}`}><strong>{result.score}</strong><span>RISK SCORE</span></div><div className="result-summary"><h3>{result.level === 'HIGH' ? 'Elevated recruitment risk' : result.level === 'MEDIUM' ? 'Verification is needed' : 'Few suspicious signals found'}</h3><p>{result.explanation}</p><div className="result-recommendation"><div>{result.level === 'LOW' ? <ShieldCheck size={17} /> : <ShieldAlert size={17} />}</div><p><strong>{t('recommendedAction')}</strong><br />{result.recommendation}</p></div></div></div>
      {opportunity && <div className="verification-grid">
        <div><strong>{t('organisationExistence')}</strong><span>{opportunity.organisationExistence}</span></div>
        <div><strong>{t('registrationVerification')}</strong><span>{opportunity.registrationVerification}</span></div>
        <div><strong>{t('governmentAffiliationStatus')}</strong><span>{opportunity.governmentAffiliation}</span></div>
        <div><strong>{t('internshipListing')}</strong><span>{opportunity.internshipListing}</span></div>
      </div>}
      {opportunity && <div className="evidence-list"><h3>{t('evidenceSources')}</h3>{opportunity.evidenceSources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer"><strong>{source.name}</strong><span>{source.purpose}</span></a>)}</div>}
      <div className="result-details"><div className="result-section-title">{t('detectedIndicators')} <span>{result.indicators.length}</span></div>{result.indicators.length ? <div className="indicator-list">{result.indicators.map((indicator) => <div className="indicator-row" key={indicator.label}><span className={`indicator-mark mark-${indicator.severity.toLowerCase()}`}>•</span><div><strong>{indicator.label}</strong><p>{indicator.detail}</p></div><RiskBadge level={indicator.severity} /></div>)}</div> : <div className="no-indicators"><ShieldCheck size={15} /> {t('noIndicators')}</div>}</div>
    </section>}
  </div>
}
