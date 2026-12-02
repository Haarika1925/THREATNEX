import { useCallback, useEffect, useState } from 'react'
import { Activity, AlertCircle, Clock3, RefreshCw, Users } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import StatCard from '../components/StatCard'
import { getAdminUserActivity, type AdminUserActivity } from '../lib/admin'
import { supabase } from '../lib/supabase'

export default function Admin() {
  const [users, setUsers] = useState<AdminUserActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadActivity = useCallback(async () => {
    setError('')
    try {
      setUsers(await getAdminUserActivity())
    } catch (reason) {
      setUsers([])
      setError(reason instanceof Error ? reason.message : 'Could not load administrator activity.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadActivity()
    const interval = window.setInterval(() => { void loadActivity() }, 15000)
    window.addEventListener('focus', loadActivity)
    const { data: { subscription } } = supabase?.auth.onAuthStateChange(() => {
      setUsers([])
      void loadActivity()
    }) ?? { data: { subscription: null } }
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', loadActivity)
      subscription?.unsubscribe()
    }
  }, [loadActivity])

  const registeredUsers = users[0]?.registered_user_count ?? 0
  const totalAnalyses = users.reduce((total, user) => total + user.analysis_count, 0)

  return <div className="page-stack">
    <section className="welcome-row">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> ADMINISTRATION</div>
        <h1>User activity</h1>
        <p className="page-subtitle">Registered accounts and analysis activity. Private analysis content is not shown.</p>
      </div>
      <button className="button button-quiet" onClick={() => void loadActivity()} disabled={loading}>
        <RefreshCw size={14} /> Refresh
      </button>
    </section>

    {error && <div className="inline-error" role="alert"><AlertCircle size={15} />{error}</div>}

    <section className="stats-grid">
      <StatCard title="Registered users" value={registeredUsers} note="Persistent Supabase profiles" icon={Users} tone="tone-blue" />
      <StatCard title="Analyses performed" value={totalAnalyses} note="Activity totals only" icon={Activity} tone="tone-green" />
    </section>

    <section className="panel history-panel">
      <div className="panel-heading">
        <div><h3>Account activity</h3><p>Registration date, analysis count, and most recent analysis</p></div>
      </div>
      {users.length ? <div className="history-table-wrap"><table className="history-table">
        <thead><tr><th>ACCOUNT</th><th>REGISTERED</th><th>ANALYSES</th><th>LAST ANALYSIS</th></tr></thead>
        <tbody>{users.map((user) => <tr key={user.profile_id}>
          <td className="history-input">{user.display_name || `User ${user.profile_id.slice(0, 8)}`}</td>
          <td className="history-date"><Clock3 size={13} />{new Date(user.registered_at).toLocaleString()}</td>
          <td>{user.analysis_count.toLocaleString()}</td>
          <td className="history-date">{user.last_analysis_at ? new Date(user.last_analysis_at).toLocaleString() : 'No analyses yet'}</td>
        </tr>)}</tbody>
      </table></div> : !loading && !error
        ? <EmptyState icon={Users} title="No registered accounts" description="New Supabase Auth signups will appear after their profile is created." />
        : loading && !error
          ? <div className="panel-heading"><div><p>Loading account activity…</p></div></div>
          : null}
      <div className="history-footer"><span>{users.length.toLocaleString()} ACCOUNT RECORDS</span><span>AGGREGATE ACTIVITY ONLY · PRIVATE ANALYSIS CONTENT HIDDEN</span></div>
    </section>
  </div>
}
