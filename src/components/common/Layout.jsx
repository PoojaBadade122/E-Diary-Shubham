import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getInitials, getAvatarColor } from '../../utils/api'
import { useState } from 'react'

// ✅ FIXED: import काढला — हाच 404 चा कारण होता
// import scalesImg from '../../assets/b.png'  ← DELETE THIS

import { 
  LuLayoutDashboard, LuBriefcase, LuGavel, LuUsers, 
  LuFileText, LuReceipt, LuCalendar, LuUser,
  LuHistory, LuLogOut, LuMenu
} from 'react-icons/lu'

// ✅ Inline SVG — कोणतीही file लागत नाही, 404 येणार नाही
const ScalesIcon = ({ size = 28, style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none"
    xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, ...style }}>
    <rect x="30.5" y="8" width="3" height="44" rx="1.5" fill="#c9a84c" />
    <rect x="18" y="52" width="28" height="3.5" rx="1.75" fill="#c9a84c" />
    <rect x="10" y="14" width="44" height="3" rx="1.5" fill="#c9a84c" />
    <line x1="14" y1="17" x2="10" y2="30" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
    <line x1="10" y1="30" x2="18" y2="30" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
    <path d="M6 30 Q14 38 22 30" stroke="#c9a84c" strokeWidth="2" fill="rgba(201,168,76,0.18)" strokeLinecap="round" />
    <line x1="50" y1="17" x2="54" y2="30" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
    <line x1="46" y1="30" x2="54" y2="30" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
    <path d="M42 33 Q50 41 58 33" stroke="#c9a84c" strokeWidth="2" fill="rgba(201,168,76,0.18)" strokeLinecap="round" />
  </svg>
)

const advocateNav = [
  { label: 'Dashboard', icon: <LuLayoutDashboard />, to: '/advocate/dashboard' },
  { label: 'Cases', icon: <LuBriefcase />, to: '/advocate/cases' },
  { label: 'Hearings', icon: <LuGavel />, to: '/advocate/hearings' },
  { label: 'Clients', icon: <LuUsers />, to: '/advocate/clients' },
  { label: 'Documents', icon: <LuFileText />, to: '/advocate/documents' },
  { label: 'Fees & Billing', icon: <LuReceipt />, to: '/advocate/fees' },
  { label: 'Calendar', icon: <LuCalendar />, to: '/advocate/calendar' },
  { label: 'My Profile', icon: <LuUser />, to: '/advocate/profile' },
]

const clientNav = [
  { label: 'Dashboard', icon: <LuLayoutDashboard />, to: '/client/dashboard' },
  { label: 'My Cases', icon: <LuBriefcase />, to: '/client/cases' },
  { label: 'Documents', icon: <LuFileText />, to: '/client/documents' },
  { label: 'My Bills', icon: <LuReceipt />, to: '/client/fees' },
  { label: 'Case Timeline', icon: <LuHistory />, to: '/client/timeline' },
  { label: 'My Profile', icon: <LuUser />, to: '/client/profile' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navItems = user?.role === 'advocate' ? advocateNav : clientNav

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-layout">
      <style>{`
        :root {
          --sidebar-bg: #0f172a;
          --sidebar-text: #94a3b8;
          --sidebar-hover: #1e293b;
          --primary-brand: #1a4f8a;
          --active-text: #ffffff;
          --card-bg: #ffffff;
          --border-color: #e2e8f0;
          --royal-gold: #c9a84c;
        }
        .app-layout {
          display: flex; height: 100vh; background-color: #f8fafc;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          width: 100%; overflow: hidden;
        }
        .sidebar {
          width: 260px; background: var(--sidebar-bg); display: flex;
          flex-direction: column; padding: 1.5rem 1rem;
          box-shadow: 4px 0 24px rgba(0,0,0,0.05);
          transition: all 0.3s cubic-bezier(0.4,0,0.2,1); flex-shrink: 0;
        }
        .sidebar-logo {
          padding: 0 0.5rem 1.25rem 0.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.08); margin-bottom: 1.5rem;
        }
        .brand {
          display: flex; align-items: center; gap: 10px; font-size: 1.4rem;
          font-weight: 800; color: var(--royal-gold) !important;
          letter-spacing: -0.025em; font-family: serif;
        }
        .sub {
          font-size: 0.7rem; color: rgba(255,255,255,0.4); margin-top: 5px;
          font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding-left: 2px;
        }
        .nav-group-label {
          font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em;
          color: #475569; font-weight: 700; padding: 0 0.75rem 0.5rem 0.75rem; margin-top: 0.5rem;
        }
        .nav-link {
          display: flex; align-items: center; gap: 12px; padding: 0.75rem 1rem;
          color: var(--sidebar-text); text-decoration: none; font-size: 0.9rem;
          font-weight: 600; border-radius: 10px; margin-bottom: 4px; transition: all 0.2s ease;
        }
        .nav-link:hover { background: var(--sidebar-hover); color: #f8fafc; }
        .nav-link.active {
          background: linear-gradient(135deg, var(--primary-brand) 0%, #245fa3 100%);
          color: var(--active-text); font-weight: 700;
          box-shadow: 0 4px 15px rgba(26,79,138,0.25);
        }
        .nav-link .icon { font-size: 1.15rem; display: flex; align-items: center; opacity: 0.8; }
        .nav-link.active .icon { opacity: 1; color: var(--royal-gold); }
        .sidebar-user {
          margin-top: auto; background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06); padding: 10px 12px;
          border-radius: 12px; display: flex; align-items: center; gap: 10px;
        }
        .sidebar-user .name {
          color: #fff; font-size: 0.85rem; font-weight: 700;
          max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .sidebar-user .role {
          color: #64748b; font-size: 0.725rem; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.02em; margin-top: 1px;
        }
        .logout-btn {
          background: none; border: none; color: #94a3b8; cursor: pointer;
          font-size: 1.15rem; padding: 6px; border-radius: 8px;
          display: inline-flex; align-items: center; transition: all 0.2s; margin-left: auto;
        }
        .logout-btn:hover { background: rgba(239,68,68,0.15); color: #f87171; }
        .main-content { flex: 1; display: flex; flex-direction: column; overflow-y: auto; height: 100vh; }
        .mobile-header {
          display: none; align-items: center; justify-content: space-between;
          padding: 0.75rem 1.25rem; background: var(--card-bg);
          border-bottom: 1px solid var(--border-color); position: sticky; top: 0; z-index: 50;
        }
        @media (max-width: 768px) {
          .sidebar {
            position: fixed; left: ${sidebarOpen ? '0' : '-280px'};
            top: 0; height: 100vh; z-index: 100; width: 260px;
          }
          .mobile-header { display: flex; }
          .mobile-overlay {
            position: fixed; inset: 0; background: rgba(15,23,42,0.4);
            backdrop-filter: blur(4px); z-index: 99;
          }
        }
      `}</style>

      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="mobile-overlay" />}

      <div className="mobile-header">
        <div className="brand" style={{ color: '#c9a84c', fontSize: '1.2rem' }}>
          <ScalesIcon size={24} />
          E-Court
        </div>
        <button className="logout-btn" style={{ color: '#0f172a', margin: 0, padding: '4px' }}
          onClick={() => setSidebarOpen(true)}>
          <LuMenu size={20} />
        </button>
      </div>

      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="brand">
            <ScalesIcon size={28} style={{ filter: 'drop-shadow(0 2px 8px rgba(201,168,76,0.3))' }} />
            E-Court
          </div>
          <div className="sub">Legal Case Management</div>
        </div>

        <nav style={{ flex: 1 }}>
          <div className="nav-group-label">
            {user?.role === 'advocate' ? 'Advocate Operations' : 'Client Panel'}
          </div>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              onClick={() => setSidebarOpen(false)}>
              <span className="icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className={`avatar ${getAvatarColor ? getAvatarColor(user?.name) : 'avatar-blue'}`}
            style={{ width: 36, height: 36, fontSize: 13, fontWeight: 700, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--primary-brand)', color: '#fff' }}>
            {getInitials ? getInitials(user?.name) : 'U'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div className="name" title={user?.name}>{user?.name || 'User Profile'}</div>
            <div className="role">{user?.role || 'Guest'}</div>
          </div>
          <button className="logout-btn" title="Secure Logout Session"
            onClick={() => setShowLogoutConfirm(true)}>
            <LuLogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      {showLogoutConfirm && (
        <div className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setShowLogoutConfirm(false)}>
          <div className="modal" style={{ maxWidth: '360px', width: '100%', padding: '1.5rem',
            borderRadius: '16px', textAlign: 'center',
            border: '1px solid var(--border-color)', background: '#fff' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚪</div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
              Secure Logout Session
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 1.25rem', lineHeight: 1.4 }}>
              Are you sure you want to end your encrypted judicial server connection?
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn"
                style={{ flex: 1, height: '38px', borderRadius: '8px', fontWeight: 600,
                  background: '#f1f5f9', border: 'none', color: '#475569' }}
                onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
              <button className="btn btn-danger"
                style={{ flex: 1, height: '38px', borderRadius: '8px', fontWeight: 600,
                  background: '#ef4444', color: '#fff', border: 'none' }}
                onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}