import { useState, useEffect } from 'react'
import { api, formatDate, formatCurrency, getStatusBadge } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import { LuFolder, LuClock, LuWallet, LuTriangleAlert, LuCalendarDays, LuShieldAlert } from 'react-icons/lu'

export default function ClientDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard')
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="page-loader" style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-page)' }}>
        <div className="spinner" style={{ border: '3px solid var(--border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', width: 34, height: 34, animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-page)' }}>
      <style>{`
        .custom-alert {
          padding: 14px 20px;
          border-radius: 14px;
          font-size: 13.5px;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          gap: 14px;
          border: 1px solid transparent;
          box-shadow: 0 4px 12px rgba(0,0,0,0.02);
          border-left: 4px solid #d97706;
          background: #fffbeb;
          color: #92400e;
        }
        .premium-stat-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          box-shadow: var(--shadow-sm);
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.2s ease;
        }
        .premium-stat-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-md);
        }
        .dashboard-row-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 6px;
          border-bottom: 1px solid var(--border);
          transition: all 0.15s ease;
        }
        .dashboard-row-item:hover {
          background-color: var(--bg-hover);
          padding-left: 10px;
          border-radius: 6px;
        }
        .calendar-badge-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 46px;
          height: 48px;
          background: var(--primary-light);
          color: var(--primary);
          border-radius: 10px;
          border: 1px solid rgba(26,79,138,0.08);
          flex-shrink: 0;
        }
      `}</style>

      {/* Topbar Welcome Strip */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Welcome, {user?.name}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>Client Workspace · Real-time legal trial board summary logs.</div>
        </div>
      </div>

      <div className="page-content" style={{ padding: '2rem' }}>
        
        {/* Urgent System Hearing Board Alerts */}
        {data?.upcomingHearings?.[0] && (
          <div className="custom-alert">
            <LuTriangleAlert size={18} style={{ flexShrink: 0, color: '#d97706' }} />
            <div style={{ fontWeight: 500 }}>
              Next Hearing Alert: <strong>{data.upcomingHearings[0].case?.caseNumber}</strong> — {data.upcomingHearings[0].case?.title} — Scheduled on {formatDate(data.upcomingHearings[0].hearingDate)} at {data.upcomingHearings[0].time} ({data.upcomingHearings[0].case?.court})
            </div>
          </div>
        )}

        {/* 3 Executive Analytics Cards Grid */}
        <div className="card-grid card-grid-3" style={{ marginBottom: '1.75rem', gap: '1.25rem' }}>
          {[
            { label: 'My Cases', value: data?.caseCount || 0, sub: 'registered legal profiles', color: 'var(--primary)', bg: '#e8f0fa', icon: <LuFolder size={20} /> },
            { label: 'Upcoming Hearings', value: data?.upcomingHearings?.length || 0, sub: 'scheduled grid board appearance', color: 'var(--warning)', bg: '#fffbeb', icon: <LuClock size={20} /> },
            { label: 'Fees Pending', value: formatCurrency(data?.feePending || 0), sub: data?.feePending === 0 ? 'All cleared ✓' : 'outstanding dues response', color: data?.feePending === 0 ? 'var(--success)' : 'var(--danger)', bg: data?.feePending === 0 ? '#e8f7f0' : '#fdecea', icon: <LuWallet size={20} /> },
          ].map((s, i) => (
            <div className="premium-stat-card" key={i}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{s.label}</div>
                <div style={{ color: 'var(--text-primary)', fontSize: '24px', fontWeight: 800, margin: '5px 0', lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>{s.sub}</div>
              </div>
              <div style={{ background: s.bg, color: s.color, padding: '11px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {s.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Double Column Data Split Deck View */}
        <div className="card-grid card-grid-2" style={{ gap: '1.5rem' }}>
          
          {/* Left Block: Client Case Logs */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: '#fff', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
            <div style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>My Cases Logs</div>
            </div>

            {(!data?.myCases || data.myCases.length === 0) && (
              <div className="empty-state" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '13px' }}>No active legal cases assigned to your registry code yet.</div>
            )}

            {data?.myCases?.map(c => (
              <div key={c._id} className="dashboard-row-item">
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 700 }}>{c.caseNumber}</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>{c.title}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', fontWeight: 500 }}>
                    Counsel: Adv. {c.advocate?.name} · Forum: {c.court}
                  </div>
                </div>
                <span className={`badge ${(getStatusBadge ? getStatusBadge(c.status) : '')}`} style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px' }}>{c.status}</span>
              </div>
            ))}
          </div>

          {/* Right Block: Upcoming Timelines Calendar Pads */}
          <div className="card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: '#fff', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
            <div style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Upcoming Board Sessions</div>
            </div>

            {(!data?.upcomingHearings || data.upcomingHearings.length === 0) && (
              <div className="empty-state" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '13px' }}>No upcoming court board hearings discovered.</div>
            )}

            {data?.upcomingHearings?.map(h => {
              const d = new Date(h.hearingDate)

              return (
                <div key={h._id} className="dashboard-row-item" style={{ alignItems: 'center' }}>
                  {/* 🌟 प्रिमियम कॅलेंडर पॅड डिझाईन */}
                  <div className="calendar-badge-box">
                    <div style={{ fontSize: '14px', fontWeight: 800, lineHeight: 1 }}>{isNaN(d.getDate()) ? '—' : d.getDate()}</div>
                    <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>
                      {isNaN(d.getDate()) ? 'TBD' : d.toLocaleString('default', { month: 'short' })}
                    </div>
                  </div>

                  <div style={{ flex: 1, overflow: 'hidden', marginLeft: '4px' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.case?.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', fontWeight: 500 }}>
                      {h.case?.court} · <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '1px 5px', borderRadius: '4px', fontWeight: 600, fontSize: '10px' }}>{h.purpose}</span>
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--warning)', flexShrink: 0, paddingLeft: '8px' }}>
                    {h.time}
                  </div>
                </div>
              )
            })}
          </div>

        </div>

        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
