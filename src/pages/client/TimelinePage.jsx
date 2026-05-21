import { useState, useEffect } from 'react'
import { api, formatDate, getStatusBadge } from '../../utils/api'
import toast from 'react-hot-toast'
import { LuCalendar, LuClock, LuBuilding, LuUser, LuInfo, LuFileText } from 'react-icons/lu'

const CASE_STAGES = [
  { key: 'Filed', label: 'Case Filed', icon: '📋', desc: 'Plaint submitted to court' },
  { key: 'Active', label: 'Notice Issued', icon: '📬', desc: 'Summons issued to opposition' },
  { key: 'Hearing', label: 'Hearings Stage', icon: '🏛', desc: 'Arguments & evidence' },
  { key: 'Judgment Pending', label: 'Final Arguments', icon: '📝', desc: 'Awaiting judgment' },
  { key: 'Closed', label: 'Judgment / Closed', icon: '✅', desc: 'Case concluded' },
]

const stageOrder = ['Filed', 'Active', 'Hearing', 'Adjourned', 'Judgment Pending', 'Closed', 'Dismissed']

export default function ClientTimelinePage() {
  const [cases, setCases] = useState([])
  const [hearings, setHearings] = useState([])
  const [selectedCase, setSelectedCase] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/cases').then(r => {
      setCases(r.data)
      if (r.data.length > 0) setSelectedCase(r.data[0])
    })
    .catch(() => toast.error('टाईमलाईन डेटा लोड करण्यास अपयश!'))
    .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (selectedCase) {
      api.get('/hearings', { params: { caseId: selectedCase._id } })
        .then(r => setHearings(r.data))
    }
  }, [selectedCase])

  if (loading) return (
    <div className="page-loader" style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '32px', height: '32px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
    </div>
  )

  const currentStageIdx = selectedCase ? stageOrder.indexOf(selectedCase.status) : 0

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-page)' }}>
      <style>{`
        .timeline-card {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
        }
        .progress-node {
          flex: 1;
          min-width: 110px;
          text-align: center;
          position: relative;
          padding: 0 4px;
        }
        .tl-container {
          position: relative;
          padding-left: 24px;
          border-left: 2px solid var(--border);
          margin-left: 12px;
          margin-top: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .tl-node-item {
          position: relative;
        }
        .tl-status-dot {
          position: absolute;
          left: -31px;
          top: 4px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #fff;
          border: 3px solid var(--border);
          z-index: 2;
        }
        .tl-status-dot.done {
          border-color: var(--success);
          background: var(--success);
        }
        .tl-status-dot.current {
          border-color: var(--primary);
          background: var(--primary);
          box-shadow: 0 0 0 4px var(--primary-light);
        }
      `}</style>

      {/* Topbar Selector Header Panel */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Case Litigation Timeline</div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '2px' }}>
            Monitor life-cycle tracks, historical hearings, and procedural updates.
          </span>
        </div>
        
        {cases.length > 1 && (
          <div className="topbar-actions">
            <select className="form-control" style={{ width: 280, background: '#fff', fontWeight: 600, border: '1px solid var(--border-strong)' }}
              value={selectedCase?._id || ''}
              onChange={e => setSelectedCase(cases.find(c => c._id === e.target.value))}>
              {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber} — {c.title?.substring(0, 20)}...</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Content Space Grid Layout Sheets */}
      <div className="page-content" style={{ padding: '2rem', maxWidth: '1150px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {!selectedCase && (
          <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 2rem', background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)' }}>
            <div style={{ fontSize: '42px', marginBottom: '8px' }}>🕐</div>
            <div style={{ fontWeight: 800, fontSize: '15px' }}>No tracked litigation profiles found</div>
          </div>
        )}

        {selectedCase && (
          <>
            {/* Meta Profile Card Info Overview Container */}
            <div className="timeline-card" style={{ position: 'relative', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.04em' }}>{selectedCase.caseNumber}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>{selectedCase.title}</div>
                  
                  <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 500, flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><LuBuilding size={13}/> {selectedCase.court}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontWeight: 600 }}><LuUser size={13}/> Adv. {selectedCase.advocate?.name}</span>
                    {selectedCase.advocate?.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><LuClock size={13}/> {selectedCase.advocate.phone}</span>}
                  </div>
                </div>
                <span className={`badge ${(getStatusBadge ? getStatusBadge(selectedCase.status) : '')}`} style={{ fontSize: '11px', fontWeight: 700, padding: '4px 12px' }}>
                  {selectedCase.status}
                </span>
              </div>
            </div>

            {/* Horizontal Steps Roadmap Framework Row Progress Tracking Block */}
            <div className="timeline-card">
              <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 800, color: 'var(--text-primary)' }}>Litigation Tracking Milestones</div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0, overflowX: 'auto', padding: '10px 0 12px' }}>
                {CASE_STAGES.map((stage, idx) => {
                  const stageIdx = stageOrder.indexOf(stage.key)
                  const done = currentStageIdx > stageIdx
                  const current = currentStageIdx === stageIdx
                  return (
                    <div key={stage.key} className="progress-node">
                      {idx < CASE_STAGES.length - 1 && (
                        <div style={{
                          position: 'absolute', top: 20, left: '50%', right: '-50%',
                          height: 3,
                          background: done ? 'var(--primary)' : 'var(--border)',
                          zIndex: 0,
                        }} />
                      )}
                      <div style={{
                        width: 42, height: 42, borderRadius: '50%',
                        margin: '0 auto 8px',
                        background: done ? 'var(--primary)' : current ? 'var(--success)' : 'var(--bg-hover)',
                        border: '3px solid ' + (done ? 'var(--primary)' : current ? 'var(--success)' : 'var(--border)'),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 16, position: 'relative', zIndex: 1,
                        boxShadow: current ? '0 0 0 4px var(--success-bg)' : 'none',
                        color: done || current ? '#fff' : 'var(--text-muted)',
                      }}>
                        {done ? '✓' : stage.icon}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        fontWeight: current || done ? 700 : 500,
                        color: done ? 'var(--primary)' : current ? 'var(--success)' : 'var(--text-muted)',
                      }}>
                        {stage.label}
                      </div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: 3, paddingInline: '4px', lineHeight: 1.2 }}>{stage.desc}</div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Vertical History Tracking Row Ledger Block Panel */}
            <div className="timeline-card">
              <div style={{ marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 800, color: 'var(--text-primary)' }}>Hearing Board History ({hearings.length})</div>
              </div>
              
              {hearings.length === 0 ? (
                <div className="empty-state" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No judicial hearings recorded yet in the system active board.
                </div>
              ) : (
                <div className="tl-container">
                  {hearings.map((h) => {
                    const done = h.status === 'Completed'
                    const current = h.status === 'Scheduled'
                    return (
                      <div key={h._id} className="tl-node-item">
                        <div className={`tl-status-dot ${done ? 'done' : current ? 'current' : ''}`} />
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: '4px' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{h.purpose}</div>
                            
                            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 500, flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><LuCalendar size={11}/> {formatDate(h.hearingDate)}</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><LuClock size={11}/> {h.time}</span>
                              {h.courtRoom && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><LuBuilding size={11}/> {h.courtRoom}</span>}
                            </div>
                            
                            {h.outcome && (
                              <div style={{ marginTop: 8, padding: '8px 12px', background: 'var(--info-bg)', borderRadius: 8, fontSize: '12.5px', color: 'var(--text-primary)', borderLeft: '3px solid var(--info)', display: 'flex', gap: '6px', alignItems: 'start' }}>
                                <LuInfo size={13} style={{ color: 'var(--info)', marginTop: '2px', flexShrink: 0 }} />
                                <div style={{ lineHeight: 1.4 }}><strong>Court Outcome:</strong> {h.outcome}</div>
                              </div>
                            )}
                            
                            {h.notes && (
                              <div style={{ marginTop: 6, padding: '6px 10px', background: 'var(--bg-page)', borderRadius: 6, fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '4px', border: '1px solid var(--border)' }}>
                                <LuFileText size={12} style={{ marginTop: '2px', flexShrink: 0, opacity: 0.6 }} />
                                <div>{h.notes}</div>
                              </div>
                            )}
                          </div>
                          
                          {/* 🌟 FIXED: Completed the broken trailing markup closure block */}
                          <span className={`badge ${h.status === 'Completed' ? 'badge-completed' : 'badge-hearing'}`} style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px' }}>
                            {h.status}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}
        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
