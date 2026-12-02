import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BriefcaseBusiness, CheckCircle2, Clock3, Link2, Mail, MessageSquareText, PhoneCall, Radar, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import RiskBadge from '../components/RiskBadge'
import StatCard from '../components/StatCard'
import { getCommunityImpact, type CommunityImpactTotals } from '../lib/communityImpact'
import { supabase } from '../lib/supabase'
import type { AnalysisResult } from '../types'

const modules = [
  { path: '/email', name: 'Email analysis', detail: 'Inspect suspicious email content', icon: '✉', tint: 'blue', tag: 'READY' },
  { path: '/sms', name: 'SMS & messages', detail: 'Check messages for scam patterns', icon: '▤', tint: 'cyan', tag: 'READY' },
  { path: '/url', name: 'URL scanner', detail: 'Evaluate a link without opening it', icon: '↗', tint: 'purple', tag: 'READY' },
  { path: '/opportunity', name: 'OpportunityShield', detail: 'Verify internship and job offers', icon: '▣', tint: 'amber', tag: 'NEW' },
  { path: '/voice', name: 'Voice analysis', detail: 'Review a call or voice transcript', icon: '≋', tint: 'green', tag: 'BETA' },
]

export default function Dashboard({ history, shared, authenticated }: { history: AnalysisResult[]; shared: boolean; authenticated: boolean }) {
  const [communityImpact, setCommunityImpact] = useState<CommunityImpactTotals | null>(null)
  const [communityImpactError, setCommunityImpactError] = useState('')
  useEffect(() => {
    let active = true
    const refreshImpact = async () => {
      try {
        const totals = await getCommunityImpact()
        if (active) { setCommunityImpact(totals); setCommunityImpactError('') }
      } catch (reason) {
        if (active) setCommunityImpactError(reason instanceof Error ? reason.message : 'Community Impact totals are unavailable.')
      }
    }
    const onUpdated = () => { void refreshImpact() }
    const onError = (event: Event) => {
      const message = (event as CustomEvent<string>).detail
      setCommunityImpactError(message || 'Analysis succeeded, but Community Impact totals could not be updated.')
      void refreshImpact()
    }
    void refreshImpact()
    window.addEventListener('threatnex:community-impact-updated', onUpdated)
    window.addEventListener('threatnex:community-impact-error', onError)
    window.addEventListener('focus', onUpdated)
    const interval = window.setInterval(onUpdated, 15000)
    const channel = supabase?.channel('community-impact-counters')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'community_impact_counters' }, onUpdated)
      .subscribe()
    return () => {
      active = false
      window.removeEventListener('threatnex:community-impact-updated', onUpdated)
      window.removeEventListener('threatnex:community-impact-error', onError)
      window.removeEventListener('focus', onUpdated)
      window.clearInterval(interval)
      if (channel && supabase) void supabase.removeChannel(channel)
    }
  }, [])
  const scope = shared ? 'All team members' : authenticated ? 'Your account' : 'This session'
  const high = history.filter((scan) => scan.level === 'HIGH').length
  const medium = history.filter((scan) => scan.level === 'MEDIUM').length
  const low = history.filter((scan) => scan.level === 'LOW').length
  const distribution = (level: string) => history.length ? Math.round((history.filter((scan) => scan.level === level).length / history.length) * 100) : 0
  const typeCount = (type: AnalysisResult['type']) => history.filter((scan) => scan.type === type).length
  const stats = [
    { title: 'Total analyses', value: history.length, note: shared ? 'Shared team workspace' : authenticated ? 'Your account history' : 'Temporary session results', icon: Radar, tone: 'tone-blue' },
    { title: 'Email analyses', value: typeCount('email'), note: scope, icon: Mail, tone: 'tone-blue' },
    { title: 'SMS analyses', value: typeCount('sms'), note: scope, icon: MessageSquareText, tone: 'tone-blue' },
    { title: 'URL analyses', value: typeCount('url'), note: scope, icon: Link2, tone: 'tone-blue' },
    { title: 'Voice analyses', value: typeCount('voice'), note: scope, icon: AudioLines, tone: 'tone-green' },
    { title: 'Call analyses', value: typeCount('call'), note: scope, icon: PhoneCall, tone: 'tone-amber' },
    { title: 'OpportunityShield', value: typeCount('opportunity'), note: scope, icon: BriefcaseBusiness, tone: 'tone-amber' },
    { title: 'High risk', value: high, note: shared ? 'Shared team total' : authenticated ? 'Your account' : 'This session', icon: ArrowUpRight, tone: 'tone-red' },
    { title: 'Medium risk', value: medium, note: shared ? 'Shared team total' : authenticated ? 'Your account' : 'This session', icon: ShieldAlert, tone: 'tone-amber' },
    { title: 'Low risk', value: low, note: shared ? 'Shared team total' : authenticated ? 'Your account' : 'This session', icon: ShieldCheck, tone: 'tone-green' },
  ]
  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="eyebrow-line" /> UNMASKING THE INVISIBLE THREAT</div><h1>Intelligence Against Digital Deception.</h1><p className="page-subtitle">Detect suspicious signals, decode risk, and defend with confidence.</p></div>
        <div className="welcome-meta"><span className="live-indicator" /> SYSTEM OPERATIONAL <span className="meta-divider" /> {shared ? 'TEAM WORKSPACE' : authenticated ? 'PERSONAL HISTORY' : 'PUBLIC ANALYSIS'}</div>
      </section>
      <section className="hero-banner">
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
        <div className="hero-copy"><div className="hero-kicker"><Sparkles size={14} /> UNMASKING THE INVISIBLE THREAT</div><h2>Detect. Decode.<br /><span>Defend.</span></h2><p>Analyze suspicious content with transparent, privacy-first threat detection.</p><Link to="/email" className="button button-primary">Start an analysis <ArrowRight size={16} /></Link></div>
        <div className="hero-visual"><div className="radar-ring ring-a" /><div className="radar-ring ring-b" /><div className="radar-ring ring-c" /><div className="radar-center"><Radar size={41} /></div><div className="radar-sweep" /><span className="radar-node node-a" /><span className="radar-node node-b" /><span className="radar-node node-c" /><div className="radar-label"><span /> THREAT MONITORING ACTIVE</div></div>
      </section>
      <section className="stats-grid">{stats.map((stat) => <StatCard key={stat.title} {...stat} />)}</section>
      <section className="module-section">
        <div className="section-heading"><div><div className="eyebrow">COMMUNITY IMPACT</div><h2>Analyses protecting the community</h2><p>Successful public and signed-in analyses across THREATNEX.</p></div><span className="module-count">LIVE TOTALS</span></div>
        {communityImpactError && <div className="inline-error" role="status">{communityImpactError}</div>}
        {communityImpact ? <div className="stats-grid">
          <StatCard title="Total analyses" value={communityImpact.total_analyses} note="All visitors" icon={Radar} tone="tone-blue" />
          <StatCard title="Email analyses" value={communityImpact.email_analyses} note="All visitors" icon={Mail} tone="tone-blue" />
          <StatCard title="SMS analyses" value={communityImpact.sms_analyses} note="All visitors" icon={MessageSquareText} tone="tone-blue" />
          <StatCard title="URL analyses" value={communityImpact.url_analyses} note="All visitors" icon={Link2} tone="tone-blue" />
          <StatCard title="OpportunityShield" value={communityImpact.opportunity_analyses} note="All visitors" icon={BriefcaseBusiness} tone="tone-amber" />
        </div> : <div className="panel"><p>{communityImpactError ? 'Live totals could not be loaded.' : 'Loading live community totals…'}</p></div>}
      </section>
      <section className="dashboard-grid">
        <div className="panel distribution-panel">
          <div className="panel-heading"><div><h3>Risk distribution</h3><p>Breakdown across completed analyses</p></div><span className="panel-menu">•••</span></div>
          {history.length ? <div className="distribution-content"><div className="donut-wrap"><div className="donut-chart" style={{ background: `conic-gradient(#fa6575 0 ${distribution('HIGH')}%, #f7b955 ${distribution('HIGH')}% ${distribution('HIGH') + distribution('MEDIUM')}%, #43d5a1 ${distribution('HIGH') + distribution('MEDIUM')}% 100%)` }}><div className="donut-hole"><strong>{history.length}</strong><span>ANALYSES</span></div></div></div><div className="legend-list"><div><i className="legend-dot high" /><span>High risk</span><b>{distribution('HIGH')}%</b></div><div><i className="legend-dot medium" /><span>Medium risk</span><b>{distribution('MEDIUM')}%</b></div><div><i className="legend-dot low" /><span>Low risk</span><b>{distribution('LOW')}%</b></div></div></div> : <EmptyState icon={Radar} title="No risk data yet" description="Your risk distribution will appear here after your first analysis." />}
        </div>
        <div className="panel activity-panel">
          <div className="panel-heading"><div><h3>Recent analyses</h3><p>Your latest threat checks</p></div><Link to="/history" className="text-link">View history <ArrowRight size={14} /></Link></div>
          {history.length ? <div className="activity-list">{history.slice(0, 5).map((scan) => <div className="activity-row" key={scan.id}><div className={`activity-type type-${scan.type}`}>{scan.type === 'email' ? '✉' : scan.type === 'sms' ? '▤' : scan.type === 'url' ? '↗' : '≋'}</div><div className="activity-description"><strong>{scan.type === 'url' ? scan.input : `${scan.type.charAt(0).toUpperCase()}${scan.type.slice(1)} analysis`}</strong><small><Clock3 size={12} />{new Date(scan.createdAt).toLocaleString()} · {scan.performedBy}</small></div><RiskBadge level={scan.level} /><span className="activity-score">{scan.score}</span></div>)}</div> : <EmptyState icon={Clock3} title="Nothing to review yet" description="Completed analyses will be listed here, with their risk scores and timestamps." />}
        </div>
      </section>
      <section className="module-section">
        <div className="section-heading"><div><div className="eyebrow">YOUR PROTECTION TOOLKIT</div><h2>Analysis modules</h2><p>Choose what you’d like to check.</p></div><span className="module-count">05 MODULES</span></div>
        <div className="module-grid">{modules.map((module) => <Link className="module-card" to={module.path} key={module.name}><div className={`module-icon ${module.tint}`}>{module.icon}</div><span className={`module-tag ${module.tag === 'BETA' ? 'beta' : ''}`}>{module.tag}</span><h3>{module.name}</h3><p>{module.detail}</p><div className="module-action">Open module <ArrowRight size={14} /></div></Link>)}</div>
      </section>
      <section className="notice-strip"><div className="notice-icon"><CheckCircle2 size={17} /></div><p><strong>Transparent by design.</strong> Results are generated by on-device style heuristics and are not a guarantee of safety. Never share passwords, OTPs, or sensitive account details.</p><div className="notice-arrows"><ArrowDownRight size={14} /></div></section>
    </div>
  )
}
