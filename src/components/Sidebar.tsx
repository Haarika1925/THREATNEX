import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Activity, AudioLines, BriefcaseBusiness, ChevronLeft, ChevronRight, Clock3, LayoutDashboard,
  Link2, Mail, Menu, MessageSquareText, PhoneCall, Shield, X,
} from 'lucide-react'
import { isTeamAdmin } from '../lib/admin'
import { supabase } from '../lib/supabase'

const navItems = [
  { to: '/', labelKey: 'overview', icon: LayoutDashboard },
  { to: '/email', labelKey: 'email', icon: Mail },
  { to: '/sms', labelKey: 'sms', icon: MessageSquareText },
  { to: '/url', labelKey: 'url', icon: Link2 },
  { to: '/opportunity', labelKey: 'opportunity', icon: BriefcaseBusiness, badge: 'NEW' },
  { to: '/voice', labelKey: 'voice', icon: AudioLines, badge: 'BETA' },
  { to: '/calls', labelKey: 'calls', icon: PhoneCall, badge: 'SOON' },
  { to: '/history', labelKey: 'history', icon: Clock3 },
  { to: '/admin', labelKey: 'admin', label: 'User activity', icon: Activity, adminOnly: true },
]

export default function Sidebar() {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [admin, setAdmin] = useState(false)
  useEffect(() => {
    if (!supabase) return
    let active = true
    const checkAdmin = () => {
      void isTeamAdmin().then((isAdmin) => { if (active) setAdmin(isAdmin) })
        .catch(() => { if (active) setAdmin(false) })
    }
    checkAdmin()
    const { data: { subscription } } = supabase.auth.onAuthStateChange(checkAdmin)
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  return (
    <>
      <button className="mobile-menu icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <div className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`} onClick={() => setMobileOpen(false)} />
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={22} strokeWidth={2.2} /></div>
          {!collapsed && <div className="brand-name">THREAT<span>NEX</span><small>THREAT INTELLIGENCE</small></div>}
        </div>
        <div className="nav-section-label">{!collapsed && t('workspace')}</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.filter((item) => !item.adminOnly || admin).map(({ to, labelKey, label, icon: Icon, badge }) => (
            <NavLink key={to} to={to} end={to === '/'} title={collapsed ? label ?? t(labelKey) : undefined}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}>
              <Icon size={18} />
              {!collapsed && <><span>{label ?? t(labelKey)}</span>{badge && <small className={`nav-badge ${badge === 'SOON' ? 'muted' : ''}`}>{badge}</small>}</>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="status-card">
            <span className="status-dot" />
            {!collapsed && <div><strong>{t('protection')}</strong><small>{t('heuristic')}</small></div>}
          </div>
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse navigation">
            {collapsed ? <ChevronRight size={17} /> : <><ChevronLeft size={17} /><span>{t('collapse')}</span></>}
          </button>
        </div>
      </aside>
    </>
  )
}
