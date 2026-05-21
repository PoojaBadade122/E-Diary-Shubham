import { useState, useEffect } from 'react'
import { api, formatDate, formatCurrency, getStatusBadge } from '../../utils/api'
import toast from 'react-hot-toast'
// ⚖️ FIXED: Swapped out conflicting icons for universally exported tokens
import { LuReceipt, LuShieldCheck, LuWallet, LuCreditCard } from 'react-icons/lu'

export default function ClientFeesPage() {
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/fees')
      .then(r => setFees(r.data))
      .catch(() => toast.error('फीस आणि इनव्हॉईस डेटा लोड करण्यास अपयश!'))
      .finally(() => setLoading(false))
  }, [])

  const total = fees.reduce((s, f) => s + f.amount, 0)

  const paid = fees
    .filter(f => f.status === 'Paid')
    .reduce((s, f) => s + f.amount, 0)

  const pending = fees
    .filter(f => f.status === 'Pending')
    .reduce((s, f) => s + f.amount, 0)

  const CARD_ACCENTS = {
    Paid: '#1a7f4e',
    Pending: '#b45309',
    Overdue: '#c0392b',
  }

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-page)' }}>
      <style>{`
        .financial-stat-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          box-shadow: var(--shadow-sm);
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .financial-stat-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-md);
        }
        .invoice-ledger-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border);
          position: relative;
          overflow: hidden;
          transition: all 0.15s ease;
          border-radius: 6px;
        }
        .invoice-ledger-row:hover {
          background-color: var(--bg-hover);
          padding-left: 1.5rem;
        }
        .invoice-ledger-row:last-child {
          border-bottom: none;
        }
      `}</style>

      {/* Topbar Layout Header */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Financial Statements</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>
            Invoice Ledger · Monitor complete case transaction logs and outstanding accounts.
          </div>
        </div>
      </div>

      <div className="page-content" style={{ padding: '2rem', maxWidth: '1150px', margin: '0 auto', width: '100%' }}>
        
        {/* 3 Analytics Cards Grid */}
        <div className="card-grid card-grid-3" style={{ marginBottom: '2rem', gap: '1.25rem' }}>
          
          <div className="financial-stat-card">
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Billed</div>
              <div style={{ color: 'var(--text-primary)', fontSize: '24px', fontWeight: 800, margin: '4px 0', lineHeight: 1.1 }}>{formatCurrency(total)}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>accumulated statement files</div>
            </div>
            <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '11px', borderRadius: '12px', display: 'flex' }}>
              <LuReceipt size={20} />
            </div>
          </div>

          <div className="financial-stat-card">
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Settled Payments</div>
              <div style={{ color: 'var(--success)', fontSize: '24px', fontWeight: 800, margin: '4px 0', lineHeight: 1.1 }}>{formatCurrency(paid)}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>all transactions cleared</div>
            </div>
            <div style={{ background: '#e8f7f0', color: 'var(--success)', padding: '11px', borderRadius: '12px', display: 'flex' }}>
              <LuShieldCheck size={20} />
            </div>
          </div>

          <div className="financial-stat-card">
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Outstanding Balance</div>
              <div style={{ color: pending > 0 ? 'var(--danger)' : 'var(--success)', fontSize: '24px', fontWeight: 800, margin: '4px 0', lineHeight: 1.1 }}>{formatCurrency(pending)}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>{pending === 0 ? 'Account balanced ✓' : 'awaiting swift clearance'}</div>
            </div>
            <div style={{ background: pending > 0 ? '#fdecea' : '#e8f7f0', color: pending > 0 ? 'var(--danger)' : 'var(--success)', padding: '11px', borderRadius: '12px', display: 'flex' }}>
              <LuWallet size={20} />
            </div>
          </div>

        </div>

        {/* Detailed Invoices Ledger Row Table Grid */}
        <div className="card" style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-lg)', background: '#fff', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
          
          {loading && (
            <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
              <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '32px', height: '32px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
            </div>
          )}

          {!loading && fees.length === 0 && (
            <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 2rem', background: '#fff' }}>
              <div style={{ fontSize: '42px', marginBottom: '8px' }}>🧾</div>
              <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>No statement logs generated</div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '4px' }}>There are no processed legal bill statements recorded under this profile session.</div>
            </div>
          )}

          {fees.map((f, i) => (
            <div key={f._id} className="invoice-ledger-row">
              
              {/* Left Stripe Accent Indicator */}
              <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: CARD_ACCENTS[f.status] || '#9aa0ad' }}></div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ background: 'var(--bg-page)', padding: '10px', borderRadius: '10px', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  <LuCreditCard size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
                    {f.feeType} <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '12px', marginLeft: '6px' }}>— {f.case?.caseNumber || 'N/A'}</span>
                  </div>

                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 500 }}>
                    {f.description || f.case?.title}
                  </div>

                  <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                    <span>📅 Invoiced: {formatDate(f.createdAt)}</span>
                    {f.dueDate && <span style={{ color: f.status === 'Pending' ? 'var(--danger)' : 'var(--text-muted)' }}>⏳ Due Maturity: {formatDate(f.dueDate)}</span>}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                  {formatCurrency(f.amount)}
                </div>

                <span className={`badge ${(getStatusBadge ? getStatusBadge(f.status) : '')}`} style={{ marginTop: '6px', fontSize: '10px', fontWeight: 700, padding: '3px 8px' }}>
                  {f.status}
                </span>
              </div>

            </div>
          ))}
        </div>

        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
