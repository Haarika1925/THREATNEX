import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import Analyzer from './pages/Analyzer'
import History from './pages/History'
import Voice from './pages/Voice'
import Calls from './pages/Calls'
import OpportunityShield from './pages/OpportunityShield'
import Admin from './pages/Admin'
import { getHistorySnapshot } from './lib/history'
import { supabase } from './lib/supabase'
import type { AnalysisResult } from './types'

export default function App() {
  const [history, setHistory] = useState<AnalysisResult[]>([])
  const [sharedHistory, setSharedHistory] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('threatnex.theme') === 'light' ? 'light' : 'dark',
  )
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('threatnex.theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#080d17' : '#f2f6fb')
  }, [theme])
  useEffect(() => {
    let active = true
    getHistorySnapshot().then(({ analyses, shared }) => {
      if (active) { setHistory(analyses); setSharedHistory(shared); setHistoryError('') }
    }).catch((error: Error) => {
      if (active) { setHistory([]); setSharedHistory(false); setHistoryError(error.message) }
    })
    return () => { active = false }
  }, [refresh])
  useEffect(() => {
    const client = supabase
    if (!client) return
    const reload = () => setRefresh((value) => value + 1)
    const { data: { subscription } } = client.auth.onAuthStateChange(() => {
      setHistory([])
      setSharedHistory(false)
      setHistoryError('')
      reload()
    })
    const channel = client.channel('team-scan-history')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scan_history' }, reload)
      .subscribe()
    const interval = window.setInterval(reload, 15000)
    window.addEventListener('focus', reload)
    return () => {
      subscription.unsubscribe()
      void client.removeChannel(channel)
      window.clearInterval(interval)
      window.removeEventListener('focus', reload)
    }
  }, [])
  const reload = () => setRefresh((value) => value + 1)
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-shell">
        <Topbar theme={theme} onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} />
        <main className="page-content">
          {historyError && <div className="inline-error" role="alert">{historyError}</div>}
          <Routes>
            <Route path="/" element={<Dashboard history={history} shared={sharedHistory} />} />
            <Route path="/email" element={<Analyzer type="email" onSaved={reload} />} />
            <Route path="/sms" element={<Analyzer type="sms" onSaved={reload} />} />
            <Route path="/url" element={<Analyzer type="url" onSaved={reload} />} />
            <Route path="/voice" element={<Voice onSaved={reload} />} />
            <Route path="/calls" element={<Calls />} />
            <Route path="/history" element={<History history={history} shared={sharedHistory} />} />
            <Route path="/opportunity" element={<OpportunityShield onSaved={reload} />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Dashboard history={history} shared={sharedHistory} />} />
          </Routes>
        </main>
        <footer className="app-footer"><span>THREATNEX <i>•</i> Unmasking the Invisible Threat <i>·</i> Detect. Decode. Defend.</span><span>HEURISTIC ANALYSIS · NOT A GUARANTEE</span></footer>
      </div>
    </div>
  )
}
