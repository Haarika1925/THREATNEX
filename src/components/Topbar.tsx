import { useEffect, useState } from 'react'
import { Bell, ChevronDown, Moon, ShieldCheck, Sun } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { useTranslation } from 'react-i18next'

const titles: Record<string, string> = {
  '/': 'Security overview',
  '/email': 'Email analysis',
  '/sms': 'SMS & message analysis',
  '/url': 'URL scanner',
  '/voice': 'Voice analysis',
  '/calls': 'Live call protection',
  '/history': 'Analysis history',
  '/opportunity': 'OpportunityShield',
  '/admin': 'User activity',
}

export default function Topbar({ theme, onToggleTheme }: { theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  const { pathname } = useLocation()
  const { i18n, t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [signUp, setSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  useEffect(() => {
    const client = supabase
    if (!client) return
    let active = true
    async function verifyExistingSession(authClient: NonNullable<typeof supabase>) {
      const { data: { session }, error: sessionError } = await authClient.auth.getSession()
      if (!active) return
      if (sessionError) {
        setAuthError(`Could not check your authentication session: ${sessionError.message}`)
        return
      }
      if (!session) {
        setUser(null)
        return
      }
      const { data, error } = await authClient.auth.getUser()
      if (!active) return
      if (error) setAuthError(`Could not verify your signed-in account: ${error.message}`)
      else if (!data.user) setAuthError('Could not verify your signed-in account: Supabase returned no user for an active session.')
      else setUser(data.user)
    }
    void verifyExistingSession(client)
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  async function submitAuth(event: React.FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setAuthError(''); setAuthMessage(''); setAuthLoading(true)
    try {
      if (signUp) {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.session) setAuthOpen(false)
        else setAuthMessage('Account created. Check your email to confirm your address, then sign in.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setAuthOpen(false)
      }
      setPassword('')
    } catch (reason) {
      setAuthError(reason instanceof Error ? reason.message : 'Authentication could not be completed.')
    } finally { setAuthLoading(false) }
  }
  async function signOut() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(error.message)
    else { setPassword(''); setAuthMessage('You are signed out.'); setAuthError('') }
  }
  return (
    <>
    <header className="topbar">
      <div className="breadcrumb"><span>THREATNEX</span><span className="crumb-slash">/</span><strong>{titles[pathname] ?? 'Security overview'}</strong></div>
      <div className="topbar-actions">
        <select className="language-select" aria-label="Language" value={i18n.resolvedLanguage?.slice(0, 2) ?? 'en'} onChange={(event) => { const language = event.target.value; void i18n.changeLanguage(language); localStorage.setItem('threatnex.language', language) }}>
          <option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option>
        </select>
        <div className="environment-pill"><span /> {t('localEnvironment')}</div>
        <button className="icon-button theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-pressed={theme === 'light'} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <button className="profile-chip auth-trigger" onClick={() => { setAuthOpen(true); setAuthError(''); setAuthMessage('') }} aria-label={user ? `Signed in as ${user.email}` : 'Account and cloud history'}>
          <div className="profile-avatar"><ShieldCheck size={17} /></div>
          <div className="profile-text"><strong>{user?.email ?? (supabase ? 'Sign in' : 'Shared history unavailable')}</strong><small>{user ? 'Supabase account' : supabase ? 'Private history or team access' : 'Supabase is required'}</small></div>
          <ChevronDown size={14} className="profile-chevron" />
        </button>
      </div>
    </header>
    {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><section className="auth-modal panel" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(event) => event.stopPropagation()}>
      <button className="modal-close" onClick={() => setAuthOpen(false)} aria-label="Close">×</button>
      <div className="auth-brand"><ShieldCheck size={20} /></div>
      <div className="eyebrow">{supabase ? 'TEAM WORKSPACE ACCESS' : 'SUPABASE REQUIRED'}</div>
      <h2 id="auth-title">{user ? 'Account settings' : supabase ? 'Sign in or create an account' : 'Shared history unavailable'}</h2>
      {user ? <><p className="auth-copy">Signed in as <strong>{user.email}</strong>. Your analyses are saved to your private account history. Authorized workspace members also see shared team analyses.</p><button className="button button-quiet auth-submit" onClick={() => void signOut()}>Sign out</button></>
        : supabase ? <><p className="auth-copy">Sign in or create an account to save private history. Shared team access is available only to accounts provisioned by a THREATNEX administrator.</p>
          <form onSubmit={submitAuth} className="auth-form">
            <label htmlFor="auth-email">EMAIL ADDRESS</label><input id="auth-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
            <label htmlFor="auth-password">PASSWORD</label><input id="auth-password" type="password" autoComplete={signUp ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
            {authError && <div className="form-error" role="alert">{authError}</div>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait…' : signUp ? 'Create account' : 'Sign in'}</button>
          </form>
          <button className="auth-mode-toggle" onClick={() => { setSignUp(!signUp); setAuthError(''); setAuthMessage('') }}>{signUp ? 'Already have an account? Sign in' : 'New here? Create an account'}</button>
        </> : <p className="auth-copy">Supabase is not configured. Shared history requires the project URL and public anon key; analyses cannot be saved permanently until it is configured.</p>}
      {authError && (user || authOpen) && <div className="form-error" role="alert">{authError}</div>}
      {authMessage && user && <div className="auth-message" role="status">{authMessage}</div>}
      <div className="auth-footnote">Never place a Supabase service-role key in the browser.</div>
    </section></div>}
    </>
  )
}
