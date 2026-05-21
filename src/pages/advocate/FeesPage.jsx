import { useState, useEffect } from 'react'
import { api, formatDate, formatCurrency, getStatusBadge } from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
// ⚖️ FIXED: Removed the non-existent LuGrid token from the import block
import { LuFileText, LuDollarSign, LuCalendar, LuX, LuPrinter, LuCircleCheck, LuTrash2 } from 'react-icons/lu'

const FEE_TYPES = ['Retainer', 'Hearing Fee', 'Consultation', 'Filing Fee', 'Miscellaneous']

export default function FeesPage() {
  const { user } = useAuth()
  const [fees, setFees] = useState([])
  const [allCases, setAllCases] = useState([])
  const [summary, setSummary] = useState({})
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedFees, setSelectedFees] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [form, setForm] = useState({ case: '', client: '', feeType: 'Retainer', amount: '', description: '', dueDate: '', notes: '' })

  const load = () => {
    setLoading(true)
    const params = filterStatus ? { status: filterStatus } : {}
    Promise.all([api.get('/fees', { params }), api.get('/fees/summary/stats')])
      .then(([fRes, sRes]) => { setFees(fRes.data); setSummary(sRes.data) })
      .catch(() => toast.error('फी डेटा लोड करण्यास अपयश!'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filterStatus])
  useEffect(() => { api.get('/cases').then(r => setAllCases(r.data)) }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleCaseChange = (caseId) => {
    const c = allCases.find(c => c._id === caseId)
    set('case', caseId)
    if (c) set('client', c.client?._id || '')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.case) return toast.error('कृपया संबंधित... केस निवडा!')
    if (Number(form.amount) <= 0) return toast.error('कृपया वैध फी रक्कम प्रविष्ट करा!')
    
    try {
      await api.post('/fees', { ...form, amount: Number(form.amount) })
      toast.success('Invoice generated successfully!')
      setShowModal(false)
      setForm({ case: '', client: '', feeType: 'Retainer', amount: '', description: '', dueDate: '', notes: '' })
      load()
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to create invoice') 
    }
  }

  const handleMarkPaid = async (id) => {
    try {
      await api.put('/fees/' + id, { status: 'Paid' })
      toast.success('Marked as paid!')
      load()
    } catch {
      toast.error('Operation failed')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this legal invoice entry?')) return
    try {
      await api.delete('/fees/' + id)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Deletion failed')
    }
  }

  const handleBulkPaid = async () => {
    if (selectedFees.length === 0) return toast.error('कोणतेही invoice select करा')
    if (!window.confirm(selectedFees.length + ' invoices paid mark करायचे का?')) return
    try {
      await Promise.all(selectedFees.map(id => api.put('/fees/' + id, { status: 'Paid' })))
      toast.success(selectedFees.length + ' invoices marked as paid!')
      setSelectedFees([])
      load()
    } catch { 
      toast.error('Failed to complete batch tracking') 
    }
  }

  const pendingFees = fees.filter(f => f.status === 'Pending')
  const toggleSelectAll = () => { setSelectedFees(selectedFees.length === pendingFees.length && pendingFees.length > 0 ? [] : pendingFees.map(f => f._id)) }
  const toggleSelect = (id) => { setSelectedFees(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]) }

  const handlePrint = (fee) => {
    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>Invoice - ${fee.invoiceNumber}</title><style>body{font-family:Arial,sans-serif;padding:2rem;color:#333;}.header{display:flex;justify-content:space-between;border-bottom:3px double #1a4f8a;padding-bottom:1rem;margin-bottom:1.5rem;}.brand{font-size:26px;font-weight:700;color:#1a4f8a;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:2rem;margin-bottom:1.5rem;}.label{font-size:11px;font-weight:700;color:#666;text-transform:uppercase;margin-bottom:6px;}table{width:100%;border-collapse:collapse;margin-bottom:1.5rem;}th{background:#1a4f8a;color:#fff;padding:8px 12px;text-align:left;font-size:13px;}td{padding:10px 12px;border-bottom:1px solid #eee;font-size:13px;}.total td{font-weight:700;font-size:16px;background:#f8f9fb;}.footer{margin-top:2rem;text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:1rem;}</style></head><body><div class="header"><div><div class="brand">⚖ eCourt</div><div style="font-size:13px;color:#666;">Legal Case Management</div></div><div style="text-align:right;"><div style="font-size:20px;font-weight:700;">INVOICE</div><div style="font-size:13px;color:#666;">${fee.invoiceNumber}</div><div style="font-size:13px;color:#666;">Date: ${formatDate(new Date())}</div></div></div><div class="grid"><div><div class="label">From (Advocate)</div><div style="font-weight:600;">${user?.name||''}</div><div style="font-size:13px;">${user?.phone||''}</div><div style="font-size:13px;">${user?.email||''}</div>${user?.barCouncilNumber?'<div style="font-size:13px;">Bar Council: '+user.barCouncilNumber+'</div>':''}</div><div><div class="label">Bill To (Client)</div><div style="font-weight:600;">${fee.client?.name||''}</div><div style="font-size:13px;">${fee.client?.email||''}</div></div></div><div style="background:#f8f9fb;border-radius:8px;padding:1rem;margin-bottom:1.5rem;"><div class="label">Case Details</div><div style="font-size:13px;"><strong>Case No:</strong> ${fee.case?.caseNumber||''}</div><div style="font-size:13px;"><strong>Title:</strong> ${fee.case?.title||''}</div></div><table><thead><tr><th>Description</th><th>Type</th><th style="text-align:right;">Amount</th></tr></thead><tbody><tr><td>${fee.description||fee.feeType}</td><td>${fee.feeType}</td><td style="text-align:right;font-weight:600;">${formatCurrency(fee.amount)}</td></tr></tbody><tfoot><tr class="total"><td colspan="2">Total Amount</td><td style="text-align:right;color:#1a4f8a;font-size:18px;">${formatCurrency(fee.amount)}</td></tr></tfoot></table><div style="display:flex;justify-content:space-between;align-items:flex-end;"><div style="font-size:12px;color:#666;">${fee.dueDate?'Due Date: '+formatDate(fee.dueDate)+'<br>':''}Status: <strong>${fee.status}</strong>${fee.notes?'<br>Notes: '+fee.notes:''}</div><div style="text-align:center;"><div style="border-top:1px solid #333;padding-top:4px;font-size:12px;width:180px;">Advocate Signature</div></div></div><div class="footer">eCourt Legal Case Management System · Confidential</div></body></html>`)
    win.document.close(); win.print()
  }

  return (
    <div className="page-wrapper">
      
      {/* Topbar Layout */}
      <div className="topbar">
        <div className="topbar-title">Fees & Billing</div>
        <div className="topbar-actions">
          {selectedFees.length > 0 && (
            <button className="btn btn-success" onClick={handleBulkPaid}>
              ✓ Mark {selectedFees.length} as Paid
            </button>
          )}
          <select className="form-control" style={{ width: 150, background: '#fff' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Invoices</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Invoice</button>
        </div>
      </div>

      {/* Main Page Content */}
      <div className="page-content">
        
        {/* Statistics Grid */}
        <div className="card-grid card-grid-4" style={{ marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Billed', value: formatCurrency(summary.total || 0), color: 'var(--text-primary)' },
            { label: 'Received', value: formatCurrency(summary.paid || 0), color: 'var(--success)' },
            { label: 'Pending', value: formatCurrency(summary.pending || 0), color: 'var(--warning)' },
            { label: 'Overdue', value: formatCurrency(summary.overdue || 0), color: 'var(--danger)' },
          ].map((s, i) => (
            <div className="stat-card" key={i}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: 22, color: s.color, fontWeight: 800 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Ledger Invoices Table display */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading ledger infrastructure...</div>
          ) : (
            <div className="table-wrapper" style={{ overflowX: 'auto', margin: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--bg-hover)' }}>
                  <tr>
                    <th style={{ width: '40px', padding: '12px 16px' }}>
                      <input 
                        type="checkbox" 
                        style={{ width: 'auto' }} 
                        checked={selectedFees.length === pendingFees.length && pendingFees.length > 0} 
                        onChange={toggleSelectAll} 
                        title="Select all pending records" 
                      />
                    </th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Invoice No.</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Case Details</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Client Profile</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Fee Type</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Amount</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Due Date</th>
                    <th style={{ padding: '12px 16px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {fees.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No generated invoice assets discovered.
                      </td>
                    </tr>
                  )}
                  {fees.map(f => (
                    <tr key={f._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 16px' }}>
                        {f.status === 'Pending' ? (
                          <input 
                            type="checkbox" 
                            style={{ width: 'auto' }} 
                            checked={selectedFees.includes(f._id)} 
                            onChange={() => toggleSelect(f._id)} 
                          />
                        ) : (
                          <input type="checkbox" disabled style={{ opacity: 0.3, width: 'auto' }} />
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: '13px' }}>{f.invoiceNumber}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{f.case?.caseNumber || 'N/A'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.case?.title}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500 }}>{f.client?.name || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ fontSize: '11px', background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>{f.feeType}</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(f.amount)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px' }}>{f.dueDate ? formatDate(f.dueDate) : '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge ${f.status === 'Paid' ? 'badge-completed' : f.status === 'Pending' ? 'badge-hearing' : 'badge-overdue'}`}>
                          {f.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'end' }}>
                          <button className="btn btn-sm" onClick={() => handlePrint(f)} title="Print Bill Receipt">
                            <LuPrinter size={12}/> Print
                          </button>
                          {f.status !== 'Paid' && (
                            <button className="btn btn-sm btn-success" onClick={() => handleMarkPaid(f._id)} style={{ padding: '4px 8px' }}>
                              ✓ Paid
                            </button>
                          )}
                          <button className="btn btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--border)', padding: '4px 6px' }} onClick={() => handleDelete(f._id)}>
                            <LuTrash2 size={12}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Setup Wizard Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '480px' }}>
            <div className="modal-header">
              <div className="modal-title" style={{ fontWeight: 700 }}>Generate Legal Invoice Fee</div>
              <button className="btn-icon" onClick={() => setShowModal(false)}><LuX size={16}/></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                
                <div className="form-group">
                  <label className="form-label">Select Active Case Reference *</label>
                  <select className="form-control" value={form.case} onChange={e => handleCaseChange(e.target.value)} required style={{ background: '#fff' }}>
                    <option value="">-- Choose Registered Litigation --</option>
                    {allCases.map(c => (
                      <option key={c._id} value={c._id}>{c.caseNumber} — {c.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Fee Transaction Type</label>
                    <select className="form-control" value={form.feeType} onChange={e => set('feeType', e.target.value)} style={{ background: '#fff' }}>
                      {FEE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Billing Amount (रक्कम ₹) *</label>
                    <input 
                      className="form-control" 
                      type="number" 
                      placeholder="e.g. 15000" 
                      value={form.amount} 
                      onChange={e => set('amount', e.target.value)} 
                      required 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Maturity Due Date *</label>
                  <input 
                    className="form-control" 
                    type="date" 
                    value={form.dueDate} 
                    onChange={e => set('dueDate', e.target.value)} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Invoice Line Item Description</label>
                  <input 
                    className="form-control" 
                    placeholder="e.g. Retainer fee for high court appeal chamber filings" 
                    value={form.description} 
                    onChange={e => set('description', e.target.value)} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Internal Audit Notes (Private Ledger)</label>
                  <textarea 
                    className="form-control" 
                    placeholder="Add cash token or installment tracking memos..." 
                    rows="2" 
                    value={form.notes} 
                    onChange={e => set('notes', e.target.value)} 
                    style={{ resize: 'none', minHeight: '60px' }} 
                  />
                </div>

              </div>
              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Invoice Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
