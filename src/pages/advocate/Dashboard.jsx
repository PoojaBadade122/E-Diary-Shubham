import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, formatDate, formatCurrency, getStatusBadge } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid
} from 'recharts'
import { 
  LuPlus, LuTriangleAlert, LuEye, LuFolder, LuClock, 
  LuCircleCheck, LuWallet, LuUsers, LuCalendarDays, LuFileSpreadsheet, LuReceipt 
} from 'react-icons/lu'

const STATUS_COLORS = {
  Active: '#1a7f4e', Hearing: '#b45309', Filed: '#1d6fa4',
  Closed: '#9aa0ad', Dismissed: '#c0392b', Adjourned: '#7c3aed', 'Judgment Pending': '#0891b2',
}

export default function AdvocateDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [cases, setCases] = useState([])
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/cases'), api.get('/fees')])
      .then(([dRes, cRes, fRes]) => { 
        setData(dRes.data); 
        setCases(cRes.data); 
        setFees(fRes.data) 
      })
      .catch(err => console.error("Error loading dashboard data:", err))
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

  const statusCount = {}
  cases.forEach(c => { statusCount[c.status] = (statusCount[c.status] || 0) + 1 })
  const pieData = Object.entries(statusCount).map(([name, value]) => ({ name, value }))

  const typeCount = {}
  cases.forEach(c => { typeCount[c.caseType] = (typeCount[c.caseType] || 0) + 1 })
  const barData = Object.entries(typeCount).map(([name, value]) => ({ name, value }))

  const feeMonths = {}
  fees.forEach(f => {
    const month = new Date(f.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' })
    if (!feeMonths[month]) feeMonths[month] = { month, paid: 0, pending: 0 }
    if (f.status === 'Paid') feeMonths[month].paid += f.amount
    else feeMonths[month].pending += f.amount
  })
  const feeBarData = Object.values(feeMonths).slice(-6)

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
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
          transition: var(--transition);
        }
        .alert-warning-soft { background: #fffbeb; border-color: #fde68a; color: #92400e; border-left: 4px solid #d97706; }
        .alert-danger-soft { background: #fff5f5; border-color: #fca5a5; color: #991b1b; border-left: 4px solid #dc2626; }
        
        .premium-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .premium-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
          border-color: rgba(26, 79, 138, 0.2);
        }

        .dashboard-list-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        .dashboard-list-item:hover {
          background-color: var(--bg-hover);
          transform: translateX(4px);
        }

        .bottom-summary-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: var(--shadow-sm);
          transition: all 0.2s ease;
        }
        .bottom-summary-card:hover {
          border-color: var(--primary);
          transform: translateY(-2px);
        }
      `}</style>

      {/* Topbar Panel Header */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Command Centre</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>Welcome back, {user?.name} · Monitor active cases and revenue cycles.</div>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => navigate('/advocate/cases')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '10px', fontWeight: 600 }}>
            <LuPlus size={14} /> New Litigation
          </button>
        </div>
      </div>

      {/* Main Workspace View Content Content */}
      <div className="page-content" style={{ padding: '2rem' }}>
        
        {/* Urgent System Alerts */}
        {data?.upcomingHearings?.[0] && (
          <div className="custom-alert alert-warning-soft">
            <LuTriangleAlert size={18} style={{ flexShrink: 0, color: '#d97706' }} />
            <div style={{ fontWeight: 500 }}>
              Next Scheduled Session: <strong style={{ color: 'var(--text-primary)' }}>{data.upcomingHearings[0].case?.caseNumber}</strong> — {data.upcomingHearings[0].case?.title} — Scheduled on {formatDate(data.upcomingHearings[0].hearingDate)} at {data.upcomingHearings[0].time}
            </div>
          </div>
        )}
        
        {data?.feeOverdue > 0 && (
          <div className="custom-alert alert-danger-soft">
            <LuTriangleAlert size={18} style={{ flexShrink: 0, color: '#dc2626' }} />
            <div style={{ flex: 1, fontWeight: 500 }}>
              <strong>Overdue Accounts Warning!</strong> — Outstanding balance of {formatCurrency(data.feeOverdue)} requires immediate audit tracing.
              <span style={{ marginLeft: 8, cursor: 'pointer', textDecoration: 'underline', fontWeight: 700 }} onClick={() => navigate('/advocate/fees')}>Open Invoice Vault →</span>
            </div>
          </div>
        )}

        {/* 4 Premium Executive Analytical Analytics Cards */}
        <div className="card-grid card-grid-4" style={{ marginBottom: '2rem', gap: '1.5rem' }}>
          {[
            { label: 'Total Active Registry', value: data?.totalCases || 0, sub: `${data?.activeCases || 0} under trial`, color: 'var(--primary)', icon: <LuFolder size={20} />, bg: '#e8f0fa' },
            { label: 'Active Hearings Stage', value: data?.hearingCases || 0, sub: 'board sessions active', color: 'var(--warning)', icon: <LuClock size={20} />, bg: '#fffbeb' },
            { label: 'Disposed Litigation', value: data?.closedCases || 0, sub: 'certified closed files', color: 'var(--success)', icon: <LuCircleCheck size={20} />, bg: '#e8f7f0' },
            { label: 'Outstanding Invoices', value: formatCurrency(data?.feePending || 0), sub: 'uncollected accounts', color: 'var(--danger)', icon: <LuWallet size={20} />, bg: '#fdecea' },
          ].map((s, i) => (
            <div className="premium-card" key={i} style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</div>
                <div style={{ color: 'var(--text-primary)', fontSize: '26px', fontWeight: 800, margin: '6px 0', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>{s.sub}</div>
              </div>
              <div style={{ background: s.bg, color: s.color, padding: '12px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.02)' }}>
                {s.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Data Analytics Graphs Section Layout */}
        <div className="card-grid card-grid-2" style={{ marginBottom: '2rem', gap: '1.5rem' }}>
          
          <div className="premium-card">
            <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}><div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Litigation Lifecycle Allocation</div></div>
            {pieData.length === 0
              ? <div className="empty-state" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records recorded yet</div>
              : <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={58} outerRadius={78} paddingAngle={4} dataKey="value" nameKey="name">
                      {pieData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || '#8884d8'} />)}
                    </Pie>
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11.5px', fontWeight: 500 }} />
                  </PieChart>
                </ResponsiveContainer>
            }
          </div>
          
          <div className="premium-card">
            <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}><div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Active Matters Categories</div></div>
            {barData.length === 0
              ? <div className="empty-state" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records recorded yet</div>
              : <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: 11, fill: 'var(--text-secondary)', fontWeight: 500 }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} style={{ fontSize: 11, fill: 'var(--text-secondary)', fontWeight: 500 }} />
                    <Tooltip cursor={{ fill: 'var(--bg-hover)' }} />
                    {/* ⚖️ FIXED: Passed an explicit border curvature expression configuration value instead of leaving braces blank */}
                    <Bar dataKey="value" fill="var(--primary)" maxBarSize={32} name="Active Records" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
            }
          </div>
        </div>

        {/* Revenue Collection Trend Chart */}
        {feeBarData.length > 0 && (
          <div className="premium-card" style={{ marginBottom: '2rem' }}>
            <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}><div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Account Balances Trend Matrix (Last 6 Months)</div></div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={feeBarData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: 11, fill: 'var(--text-secondary)', fontWeight: 500 }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: 11, fill: 'var(--text-secondary)', fontWeight: 500 }} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'k'} />
                <Tooltip formatter={v => formatCurrency(v)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11.5px', fontWeight: 500, paddingTop: '4px' }} />
                {/* ⚖️ FIXED: Passed an explicit border curvature expression configuration value instead of leaving braces blank */}
                <Bar dataKey="paid" fill="#1a7f4e" name="Collected Cleared" maxBarSize={24} radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="#b45309" name="Outstanding Balance" maxBarSize={24} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Double Column Granular Data Ledgers Sheet */}
        <div className="card-grid card-grid-2" style={{ marginBottom: '2rem', gap: '1.5rem' }}>
          
          {/* Recent Records Hub */}
          <div className="premium-card" style={{ paddingInline: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Recent Registered Matters</div>
              <button className="btn btn-sm" style={{ padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 4, borderRadius: '6px', fontWeight: 600 }} onClick={() => navigate('/advocate/cases')}>
                Open Ledger <LuEye size={12} />
              </button>
            </div>
            {data?.recentCases?.length === 0 && <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No logs tracked yet</div>}
            {data?.recentCases?.map(c => (
              <div key={c._id} onClick={() => navigate('/advocate/cases/' + c._id)} className="dashboard-list-item">
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700 }}>{c.caseNumber}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>{c.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>Client: {c.client?.name || '—'} · Forum: {c.court}</div>
                </div>
                <span className={'badge ' + (getStatusBadge ? getStatusBadge(c.status) : '')} style={{ fontSize: '11px', padding: '2px 8px', fontWeight: 700 }}>{c.status}</span>
              </div>
            ))}
          </div>

          {/* Upcoming Court Appearances Board Panel */}
          <div className="premium-card" style={{ paddingInline: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Upcoming Board Appearances</div>
              <button className="btn btn-sm" style={{ padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 4, borderRadius: '6px', fontWeight: 600 }} onClick={() => navigate('/advocate/hearings')}>
                Open Calendar <LuEye size={12} />
              </button>
            </div>
            {data?.upcomingHearings?.length === 0 && <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No board sessions scheduled</div>}
            {data?.upcomingHearings?.map(h => (
              <div key={h._id} onClick={() => navigate('/advocate/cases/' + h.case?._id)} className="dashboard-list-item">
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.case?.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>Purpose: {h.purpose} · Forum: {h.case?.court || 'District Court'}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--primary)' }}>{formatDate(h.hearingDate)}</div>
                  <div style={{ fontSize: 11, color: 'var(--warning)', fontWeight: 700, marginTop: '1px' }}>{h.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Core Metrics Bottom Summary Card Counters */}
        <div className="card-grid card-grid-4" style={{ gap: '1.25rem' }}>
          {[
            { label: 'Total Clients Associated', value: data?.totalClients || 0, icon: <LuUsers size={18} color="#1d6fa4" /> },
            { label: 'Total Scheduled Sessions', value: data?.totalUpcomingHearings || 0, icon: <LuCalendarDays size={18} color="#b45309" /> },
            { label: 'Secured Vault Files', value: data?.totalDocuments || 0, icon: <LuFileSpreadsheet size={18} color="#1a7f4e" /> },
            { label: 'Total Billed Invoices', value: data?.totalInvoices || 0, icon: <LuReceipt size={18} color="#6b7280" /> },
          ].map((item, idx) => (
            <div className="bottom-summary-card" key={idx}>
              <div style={{ background: 'var(--bg-hover)', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                {item.icon}
              </div>
              <div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{item.value}</div>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em', marginTop: '4px' }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
