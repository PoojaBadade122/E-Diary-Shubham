import { useState, useEffect } from 'react'
import { api, formatDate, getStatusBadge } from '../../utils/api'
import toast from 'react-hot-toast'
// ⚖️ पक्षकारांना प्रिमियम लुक देण्यासाठी आयकॉन्स
import { LuSearch, LuX, LuFileText, LuBuilding, LuUser, LuCalendar, LuActivity, LuInfo } from 'react-icons/lu'

const STATUS_COLORS = {
  Active: '#1a7f4e', Hearing: '#b45309', Filed: '#1d6fa4',
  Closed: '#9aa0ad', Dismissed: '#c0392b', Adjourned: '#7c3aed', 'Judgment Pending': '#0891b2',
}

export default function ClientCasesPage() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('') // 🌟 नवीन फिचर: सर्च बार स्टेट

  useEffect(() => {
    api
      .get('/cases')
      .then(r => setCases(r.data))
      .catch(() => toast.error('केस डेटा लोड करण्यास अपयश!'))
      .finally(() => setLoading(false))
  }, [])

  // 🌟 नवीन फिचर: फ्रंटएंड रिअल-टाईम फिल्टरेशन
  const filteredCases = cases.filter(c => 
    c.caseNumber?.toLowerCase().includes(search.toLowerCase()) ||
    c.title?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-page)' }}>
      <style>{`
        .client-case-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          position: relative;
          overflow: hidden;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }
        .client-case-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
          border-color: rgba(26, 79, 138, 0.2);
        }
        .meta-row-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 16px;
          fontSize: 12.5px;
          color: var(--text-secondary);
          border-top: 1px solid var(--border);
          padding-top: 12px;
          margin-top: 12px;
        }
      `}</style>

      {/* 🔮 प्रिमियम टॉपबार आणि सर्च बार एकत्र */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>My Active Cases</div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '2px' }}>
            Track litigation updates, counsel registries and court allocations.
          </span>
        </div>
      </div>

      {/* 🔍 सर्च फिल्टरेशन पट्टी (New UI Layer) */}
      <div className="topbar" style={{ background: 'transparent', borderBottom: 'none', height: 'auto', padding: '0 2rem 1rem', marginTop: '15px' }}>
        <div className="search-box" style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}><LuSearch size={14}/></span>
          <input 
            className="form-control" 
            placeholder="Search by case number or title..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ paddingLeft: 36, width: '100%', background: '#fff' }} 
          />
        </div>
      </div>

      {/* 💼 केसेस डिस्प्ले मॅट्रिक्स */}
      <div className="page-content" style={{ padding: '0 2rem 2rem' }}>
        {loading && (
          <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '32px', height: '32px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
          </div>
        )}

        {!loading && filteredCases.length === 0 && (
          <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 2rem', background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)' }}>
            <div style={{ fontSize: '42px', marginBottom: '8px' }}>📁</div>
            <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>No assigned cases tracked</div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '4px' }}>Your legal counsel hasn't registered or assigned any case logs yet.</div>
          </div>
        )}

        <div className="card-grid card-grid-3" style={{ gap: '1.5rem' }}>
          {filteredCases.map(c => (
            <div key={c._id} className="client-case-card" onClick={() => setSelected(c)}>
              {/* 🌟 डाव्या बाजूची प्रिमियम रंगीत अ‍ॅक्सेंट लाईन */}
              <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: STATUS_COLORS[c.status] || 'var(--primary)' }}></div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.02em' }}>
                    {c.caseNumber}
                  </div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }} title={c.title}>
                    {c.title}
                  </h3>
                </div>
                <span className={`badge ${getStatusBadge ? getStatusBadge(c.status) : ''}`} style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px' }}>
                  {c.status}
                </span>
              </div>

              {c.opposingParty && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '8px' }}>
                  vs <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{c.opposingParty}</span>
                </div>
              )}

              {/* 🗂️ मॅट्रिक्स रो ग्रिड */}
              <div className="meta-row-grid">
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>📋 {c.caseType}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.court}>🏛️ {c.court}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600, color: 'var(--primary)' }}>⚖️ Adv. {c.advocate?.name?.split(' ')[0]}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>📅 {formatDate(c.filingDate)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🔍 पक्षकार सविस्तर केस मोडल विझार्ड */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '480px', overflow: 'hidden' }}>
            <div className="modal-header" style={{ borderBottom: '1px solid var(--border)' }}>
              <div>
                <div className="modal-title" style={{ fontWeight: 800, fontSize: '16px', color: 'var(--text-primary)' }}>{selected.title}</div>
                <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700, marginTop: '2px' }}>{selected.caseNumber}</div>
              </div>
              <button className="btn-icon" onClick={() => setSelected(null)}><LuX size={16}/></button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <div style={{ background: 'var(--primary-light)', padding: '10px 14px', borderRadius: '8px', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(26,79,138,0.06)' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700 }}>Trial Session Status</span>
                <span className={`badge ${getStatusBadge ? getStatusBadge(selected.status) : ''}`} style={{ fontSize: '11px', fontWeight: 700, padding: '3px 10px' }}>{selected.status}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {[
                  { label: 'Case Category', val: selected.caseType, icon: <LuFileText size={13}/> },
                  { label: 'Court Establishment', val: selected.court, icon: <LuBuilding size={13}/> },
                  { label: 'Official Filing Date', val: formatDate(selected.filingDate), icon: <LuCalendar size={13}/> },
                  { label: 'Appointed Counsel', val: `Adv. ${selected.advocate?.name}`, icon: <LuUser size={13}/> },
                  { label: 'Advocate Contact', val: selected.advocate?.phone || '—', icon: <LuUser size={13}/> },
                  { label: 'Opposing Party', val: selected.opposingParty || '—', icon: <LuUser size={13}/> },
                  { label: 'Opposing Advocate', val: selected.opposingAdvocate || '—', icon: <LuUser size={13}/> },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: idx === 6 ? 'none' : '1px solid var(--border)', fontSize: '13.5px', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                      <span style={{ color: 'var(--primary)', opacity: 0.7 }}>{item.icon}</span> {item.label}
                    </span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right', maxWidth: '55%' }}>
                      {item.val}
                    </span>
                  </div>
                ))}
              </div>

              {selected.description && (
                <div style={{ marginTop: '1.25rem', padding: '12px', background: 'var(--bg-hover)', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', gap: '8px', alignItems: 'start' }}>
                  <LuInfo size={14} style={{ color: 'var(--primary)', marginTop: '2px', flexShrink: 0 }} />
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '2px' }}>Case Summary Context:</strong>
                    {selected.description}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
              <button className="btn btn-primary" style={{ width: '100%', borderRadius: '8px', height: '38px', fontWeight: 600 }} onClick={() => setSelected(null)}>
                Close Record Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
