import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, formatDate, getStatusBadge, formatCurrency } from '../../utils/api'
import toast from 'react-hot-toast'

const STATUSES = ['Filed', 'Active', 'Hearing', 'Adjourned', 'Judgment Pending', 'Closed', 'Dismissed']

export default function CaseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [c, setC] = useState(null)
  const [hearings, setHearings] = useState([])
  const [docs, setDocs] = useState([])
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({})
  const [activeTab, setActiveTab] = useState('details')

  const load = async () => {
    try {
      const [cRes, hRes, dRes, fRes] = await Promise.all([
        api.get('/cases/' + id),
        api.get('/hearings', { params: { caseId: id } }),
        api.get('/documents', { params: { caseId: id } }),
        api.get('/fees', { params: { caseId: id } }),
      ])
      setC(cRes.data); setHearings(hRes.data); setDocs(dRes.data); setFees(fRes.data)
      setForm({ status: cRes.data.status, notes: cRes.data.notes || '', judge: cRes.data.judge || '', courtRoom: cRes.data.courtRoom || '', opposingParty: cRes.data.opposingParty || '', opposingAdvocate: cRes.data.opposingAdvocate || '' })
    } catch {
      toast.error('केस डेटा लोड करण्यास अपयश!')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [id])

  const handleUpdate = async () => {
    setSaving(true)
    try {
      const updated = await api.put('/cases/' + id, form)
      setC(updated.data); setEditing(false); toast.success('Case updated!')
      load()
    } catch { toast.error('Update failed') }
    finally { setSaving(false) }
  }

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleExportPDF = () => {
    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>Case Report - ${c.caseNumber}</title><style>body{font-family:Arial,sans-serif;padding:2rem;color:#333;}h1{color:#1a4f8a;font-size:22px;}h2{color:#1a4f8a;font-size:16px;border-bottom:2px solid #1a4f8a;padding-bottom:4px;margin-top:1.5rem;}.brand{font-size:24px;font-weight:700;color:#1a4f8a;margin-bottom:0.5rem;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem;}.row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee;font-size:13px;}.label{color:#666;}.value{font-weight:500;}.badge{display:inline-block;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#e8f4fd;color:#1d6fa4;}table{width:100%;border-collapse:collapse;margin-top:0.5rem;}th{background:#1a4f8a;color:#fff;padding:8px;text-align:left;font-size:12px;}td{padding:7px 8px;border-bottom:1px solid #eee;font-size:12px;}.footer{margin-top:2rem;text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:1rem;}.notes-box{background:#f8f9fb;padding:0.75rem;border-radius:6px;font-size:13px;margin-top:0.5rem;white-space:pre-wrap;}</style></head><body><div class="brand">⚖ eCourt</div><div style="font-size:11px;color:#999;margin-bottom:1.5rem;">Case Report · Generated on ${formatDate(new Date())}</div><h1>${c.caseNumber} — ${c.title}</h1><span class="badge">${c.status}</span><h2>Case Details</h2><div class="grid"><div>${[['Case Type',c.caseType],['Court',c.court],['Court Room',c.courtRoom||'—'],['Judge',c.judge||'—']].map(([l,v])=>'<div class="row"><span class="label">'+l+'</span><span class="value">'+v+'</span></div>').join('')}</div><div>${[['Filing Date',formatDate(c.filingDate)],['Next Hearing',formatDate(c.nextHearingDate)],['Opposing Party',c.opposingParty||'—'],['Opposing Advocate',c.opposingAdvocate||'—']].map(([l,v])=>'<div class="row"><span class="label">'+l+'</span><span class="value">'+v+'</span></div>').join('')}</div></div><h2>Client</h2><div class="row"><span class="label">Name</span><span class="value">${c.client?.name}</span></div><div class="row"><span class="label">Email</span><span class="value">${c.client?.email}</span></div><div class="row"><span class="label">Phone</span><span class="value">${c.client?.phone||'—'}</span></div>${c.notes?'<h2>Notes</h2><div class="notes-box">'+c.notes+'</div>':''}<h2>Hearings (${hearings.length})</h2>${hearings.length===0?'<div style="color:#999;font-size:13px;">No hearings recorded</div>':'<table><thead><tr><th>Date</th><th>Purpose</th><th>Time</th><th>Status</th><th>Outcome</th></tr></thead><tbody>'+hearings.map(h=>'<tr><td>'+formatDate(h.hearingDate)+'</td><td>'+h.purpose+'</td><td>'+h.time+'</td><td>'+h.status+'</td><td>'+(h.outcome||'—')+'</td></tr>').join('')+'</tbody></table>'}<h2>Fees Summary</h2><div class="row"><span class="label">Total Billed</span><span class="value">${formatCurrency(fees.reduce((s,f)=>s+f.amount,0))}</span></div><div class="row"><span class="label">Paid</span><span class="value">${formatCurrency(fees.filter(f=>f.status==='Paid').reduce((s,f)=>s+f.amount,0))}</span></div><div class="row"><span class="label">Pending</span><span class="value">${formatCurrency(fees.filter(f=>f.status==='Pending').reduce((s,f)=>s+f.amount,0))}</span></div><div class="footer">eCourt Legal Case Management System · Confidential</div></body></html>`)
    win.document.close(); win.print()
  }

  if (loading) return <div className="page-loader"><div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)' }}></div></div>
  if (!c) return <div className="page-content"><div className="empty-state"><div className="empty-title">Case not found</div></div></div>

  const tabStyle = (t) => ({
    padding: '12px 20px', fontSize: 13, cursor: 'pointer',
    fontWeight: activeTab === t ? 600 : 400,
    color: activeTab === t ? 'var(--primary)' : 'var(--text-secondary)',
    borderBottom: activeTab === t ? '2px solid var(--primary)' : '2px solid transparent',
    background: 'none', border: 'none', fontFamily: 'inherit',
    transition: 'var(--transition)'
  })

  return (
    <div className="page-wrapper">
      
      {/* Topbar Layout View */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn" onClick={() => navigate('/advocate/cases')} style={{ padding: '6px 12px' }}>← Back</button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="topbar-title" style={{ fontSize: '18px', fontWeight: 800 }}>{c.caseNumber}</div>
              <span className={`badge ${getStatusBadge ? getStatusBadge(c.status) : ''}`}>{c.status}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: '1px' }}>{c.title}</div>
          </div>
        </div>
        <div className="topbar-actions" style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={handleExportPDF}>🖨 Export PDF</button>
          {editing
            ? (
              <>
                <button className="btn" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>{saving ? 'Saving...' : '💾 Save Changes'}</button>
              </>
            ) : <button className="btn btn-primary" onClick={() => setEditing(true)}>✏ Edit Profile</button>
          }
        </div>
      </div>

      {/* Tab Selection Row Slider */}
      <div style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '0 1.5rem', display: 'flex', gap: 4, flexShrink: 0 }}>
        {[
          ['details','📋 Details'],
          ['hearings','📅 Hearings ('+hearings.length+')'],
          ['documents','📄 Docs ('+docs.length+')'],
          ['fees','₹ Fees ('+fees.length+')']
        ].map(([key,label]) => (
          <button key={key} style={tabStyle(key)} onClick={() => setActiveTab(key)}>{label}</button>
        ))}
      </div>

      {/* Workspace Wrapper Sheets */}
      <div className="page-content">
        
        {/* TAB 1: DETAILS */}
        {activeTab === 'details' && (
          <div className="card-grid card-grid-2">
            
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="card-title" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>Case Registration Logistics</div>
              {editing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Litigation Lifecycle Status</label>
                    <select className="form-control" value={form.status} onChange={e => setF('status', e.target.value)} style={{ background: '#fff' }}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Presiding Judge Name</label>
                      <input className="form-control" value={form.judge} onChange={e => setF('judge', e.target.value)} placeholder="Enter Hon. Judge Name" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Court Room Allocation</label>
                      <input className="form-control" value={form.courtRoom} onChange={e => setF('courtRoom', e.target.value)} placeholder="e.g. Room No. 4" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Opposing Party Name</label>
                      <input className="form-control" value={form.opposingParty} onChange={e => setF('opposingParty', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Opposing Advocate Council</label>
                      <input className="form-control" value={form.opposingAdvocate} onChange={e => setF('opposingAdvocate', e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Internal Workspace Memos / Notes</label>
                    <textarea className="form-control" value={form.notes} onChange={e => setF('notes', e.target.value)} style={{ resize: 'none', minHeight: '80px' }} />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {[
                    ['Case Category Type', c.caseType],
                    ['Target Court Forum', c.court],
                    ['Court Room Code', c.courtRoom || '—'],
                    ['Presiding Jurist', c.judge || '—'],
                    ['Opposing Party', c.opposingParty || '—'],
                    ['Opposing Advocate', c.opposingAdvocate || '—'],
                    ['Filing Date History', formatDate(c.filingDate)],
                    ['Next Board Session', formatDate(c.nextHearingDate) || 'No scheduled date']
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '1.5rem', height: 'fit-content' }}>
              <div className="card-title" style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>Client Profile Reference</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Full Client Name</span>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{c.client?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Registered Email</span>
                  <span style={{ fontWeight: 500 }}>{c.client?.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Contact Mobile</span>
                  <span style={{ fontWeight: 600 }}>{c.client?.phone || '—'}</span>
                </div>
              </div>

              {c.description && (
                <div style={{ marginTop: '1.5rem' }}>
                  <div className="form-label" style={{ fontWeight: 700 }}>Case Summary Outline</div>
                  <div style={{ background: 'var(--bg-hover)', padding: '12px', borderRadius: '8px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', border: '1px solid var(--border)' }}>
                    {c.description}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: HEARINGS */}
        {activeTab === 'hearings' && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrapper" style={{ margin: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--bg-hover)' }}>
                  <tr>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Hearing Date</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Purpose Stage</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Time Frame</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Room</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Session Status</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Court Order Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {hearings.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No hearings scheduled for this litigation trace.</td></tr>
                  )}
                  {hearings.map(h => (
                    <tr key={h._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700 }}>{formatDate(h.hearingDate)}</td>
                      <td style={{ padding: '14px 16px' }}><span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>{h.purpose}</span></td>
                      <td style={{ padding: '14px 16px', fontSize: '13px' }}>{h.time}</td>
                      <td style={{ padding: '14px 16px', fontSize: '13px' }}>{h.courtRoom || '—'}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span className={`badge ${h.status === 'Completed' ? 'badge-completed' : 'badge-hearing'}`}>{h.status}</span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{h.outcome || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DOCUMENTS */}
        {activeTab === 'documents' && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrapper" style={{ margin: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--bg-hover)' }}>
                  <tr>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Document Vault Name</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Category Type</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Size Metrics</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Portal Clearance</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Execution File</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No verification materials uploaded to this ledger.</td></tr>
                  )}
                  {docs.map(d => (
                    <tr key={d._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700 }}>{d.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{d.originalName}</div>
                      </td>
                      <td style={{ padding: '14px 16px' }}><span className="badge badge-filed" style={{ fontSize: '11px' }}>{d.documentType}</span></td>
                      <td style={{ padding: '14px 16px', fontSize: '13px' }}>{d.fileSize ? (d.fileSize / 1024).toFixed(1) + ' KB' : '—'}</td>
                      <td style={{ padding: '14px 16px' }}>{d.isSharedWithClient ? <span className="badge badge-active">Shared</span> : <span className="badge badge-closed">Private Vault</span>}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <a href={'/uploads/' + d.filePath} target="_blank" rel="noreferrer" className="btn btn-sm">View Vault File</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: FEES */}
        {activeTab === 'fees' && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrapper" style={{ margin: 0, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--bg-hover)' }}>
                  <tr>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Invoice Tracking ID</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Fee Milestone Category</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Maturity Due Date</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Amount Ledger Scale</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Accounting Status</th>
                  </tr>
                </thead>
                <tbody>
                  {fees.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No generated billing items found inside the active session.</td></tr>
                  )}
                  {fees.map(f => (
                    <tr key={f._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700 }}>{f.invoiceNumber || 'N/A'}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 500 }}>{f.feeType}</td>
                      <td style={{ padding: '14px 16px', fontSize: '13px' }}>{f.dueDate ? formatDate(f.dueDate) : '—'}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(f.amount)}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <span className={`badge ${f.status === 'Paid' ? 'badge-completed' : 'badge-hearing'}`}>{f.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
