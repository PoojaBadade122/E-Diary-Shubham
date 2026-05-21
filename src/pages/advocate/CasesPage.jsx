import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, formatDate, getStatusBadge } from '../../utils/api'
import toast from 'react-hot-toast'
import { 
  LuSearch, LuPrinter, LuDownload, LuUpload, LuPlus, 
  LuX, LuFileText, LuBriefcase, LuScale, LuShield, LuHeart, 
  LuUsers, LuCoins, LuBuilding, LuFolderHeart, LuCircleAlert, 
  LuCircleCheck, LuArchive, LuArchiveRestore, LuExternalLink
} from 'react-icons/lu'

const CASE_TYPES = ['Civil', 'Criminal', 'Family', 'Labour', 'Consumer', 'Revenue', 'Other']
const STATUSES = ['Filed', 'Active', 'Hearing', 'Adjourned', 'Judgment Pending', 'Closed', 'Dismissed']

export default function CasesPage() {
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterClient, setFilterClient] = useState('')
  const [importing, setImporting] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const [importPreview, setImportPreview] = useState([])
  const fileRef = useRef()
  
  // आर्चिव्ह व्यवस्थापन स्टेट्स
  const [includeArchived, setIncludeArchived] = useState(false) 
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)
  const [caseToArchive, setCaseToArchive] = useState(null)
  const [archiveReason, setArchiveReason] = useState('') 

  const [form, setForm] = useState({
    caseNumber: '', title: '', caseType: 'Civil', court: '',
    client: '', filingDate: '', opposingParty: '',
    opposingAdvocate: '', description: ''
  })

  const load = () => {
    const params = { includeArchived: includeArchived.toString() }
    if (filterStatus) params.status = filterStatus
    if (search) params.search = search
    
    api.get('/cases', { params }).then(r => {
      let data = r.data
      if (filterClient) data = data.filter(c => c.client?._id === filterClient)
      setCases(data)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filterStatus, search, filterClient, includeArchived])
  useEffect(() => { api.get('/clients').then(r => setClients(r.data)) }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanForm = {
      ...form,
      caseNumber: form.caseNumber.trim(),
      title: form.title.trim(),
      court: form.court.trim()
    }
    try {
      await api.post('/cases', cleanForm)
      toast.success('Case registered successfully!')
      setShowModal(false)
      setForm({ caseNumber: '', title: '', caseType: 'Civil', court: '', client: '', filingDate: '', opposingParty: '', opposingAdvocate: '', description: '' })
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration Failed')
    }
  }

  const handleArchiveClick = (e, caseObj) => {
    e.stopPropagation() 
    setCaseToArchive(caseObj)
    setArchiveReason('')
    setShowArchiveConfirm(true)
  }

  const handleConfirmArchive = async () => {
    if (!caseToArchive) return
    if (!archiveReason.trim()) return toast.error('आर्चिव्हचे कायदेशीर कारण लिहिणे बंधनकारक आहे!')
    try {
      await api.put(`/cases/${caseToArchive._id}`, { 
        isArchived: true,
        notes: `Case archived. Reason: ${archiveReason.trim()}`
      })
      toast.success('Case successfully moved to legal archives!')
      setShowArchiveConfirm(false)
      setCaseToArchive(null)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to archive case')
    }
  }

  const handleRestoreArchive = async (e, caseId) => {
    e.stopPropagation() 
    try {
      await api.put(`/cases/${caseId}`, { isArchived: false }) 
      toast.success('Case restored to active registry successfully!')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to restore case')
    }
  }

  const handleExportCSV = () => {
    const headers = ['Case Number', 'Title', 'Type', 'Court', 'Client', 'Status', 'Filing Date', 'Next Hearing', 'Opposing Party', 'Opposing Advocate']
    const rows = cases.map(c => [c.caseNumber, c.title, c.caseType, c.court, c.client?.name || '', c.status, formatDate(c.filingDate), formatDate(c.nextHearingDate), c.opposingParty || '', c.opposingAdvocate || ''])
    const csv = [headers, ...rows].map(row => row.map(val => '"' + String(val || '').replace(/"/g, '""') + '"').join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'ecourt-cases-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Spreadsheet exported!')
  }

  const handleImportFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImportFile(file)
    const reader = new FileReader()
    reader.onload = (evt) => {
      const text = evt.target.result
      const lines = text.split('\n').filter(l => l.trim())
      if (lines.length === 0) return
      const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim())
      const preview = lines.slice(1, 6).map(line => {
        const vals = line.split(',').map(v => v.replace(/"/g, '').trim())
        const obj = {}
        headers.forEach((h, i) => obj[h] = vals[i] || '')
        return obj
      })
      setImportPreview(preview)
    }
    reader.readAsText(file)
  }

  const handleImportSubmit = async () => {
    if (!importFile) return toast.error('Please select a CSV file')
    setImporting(true)
    try {
      const reader = new FileReader()
      reader.onload = async (evt) => {
        const text = evt.target.result
        const lines = text.split('\n').filter(l => l.trim())
        if (lines.length <= 1) {
          toast.error('CSV template is blank')
          setImporting(false)
          return
        }
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim())
        const rows = lines.slice(1).map(line => {
          const vals = line.split(',').map(v => v.replace(/"/g, '').trim())
          const obj = {}
          headers.forEach((h, i) => obj[h] = vals[i] || '')
          return obj
        })
        let success = 0, failed = 0
        for (const row of rows) {
          const clientMatch = clients.find(c => c.name.toLowerCase() === (row['Client'] || '').toLowerCase())
          try {
            await api.post('/cases', { caseNumber: row['Case Number'], title: row['Title'], caseType: row['Type'] || 'Civil', court: row['Court'], client: clientMatch?._id || '', status: row['Status'] || 'Filed', opposingParty: row['Opposing Party'] || '', opposingAdvocate: row['Opposing Advocate'] || '' })
            success++
          } catch { failed++ }
        }
        toast.success(`${success} profiles imported successfully!`)
        setShowImport(false); setImportFile(null); setImportPreview([]); load(); setImporting(false)
      }
      reader.readAsText(importFile)
    } catch { toast.error('Import failed'); setImporting(false) }
  }

  const handlePrint = () => {
    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>Cases Registry - eCourt</title><style>body{font-family:Arial,sans-serif;padding:2rem;}h1{color:#1a4f8a;font-size:20px;}.sub{color:#666;font-size:12px;margin-bottom:1.5rem;}table{width:100%;border-collapse:collapse;font-size:12px;}th{background:#1a4f8a;color:#fff;padding:8px;text-align:left;}td{padding:7px 8px;border-bottom:1px solid #eee;}tr:nth-child(even) td{background:#f8f9fb;}@media print{button{display:none;}}</style></head><body><div><h1>⚖ eCourt — Cases Registry</h1><div class="sub">Generated on ${formatDate(new Date())} · Total: ${cases.length} cases</div></div><table><thead><tr><th>#</th><th>Case Number</th><th>Title</th><th>Type</th><th>Court</th><th>Client</th><th>Status</th><th>Filing Date</th><th>Next Hearing</th></tr></thead><tbody>${cases.map((c, i) => `<tr><td>${i + 1}</td><td><strong>${c.caseNumber}</strong></td><td>${c.title}</td><td>${c.caseType}</td><td>${c.court}</td><td>${c.client?.name || '—'}</td><td>${c.status}</td><td>${formatDate(c.filingDate)}</td><td>${formatDate(c.nextHearingDate)}</td></tr>`).join('')}</tbody></table></body></html>`)
    win.document.close(); win.print()
  }

  const civilCount = cases.filter(c => c.caseType === 'Civil').length;
  const crimCount = cases.filter(c => c.caseType === 'Criminal').length;
  const familyCount = cases.filter(c => c.caseType === 'Family').length;
  const labourCount = cases.filter(c => c.caseType === 'Labour').length;
  const consumerCount = cases.filter(c => c.caseType === 'Consumer').length;
  const revenueCount = cases.filter(c => c.caseType === 'Revenue').length;
  const otherCount = cases.filter(c => c.caseType === 'Other').length;

  return (
    <div className="page-wrapper">
      <style>{`
        .mini-stats-bar { display: flex; gap: 12px; margin-bottom: 1.5rem; overflow-x: auto; padding: 4px; scrollbar-width: thin; }
        .mini-stat-pill { background: #fff; border: 1px solid var(--border); padding: 10px 16px; border-radius: 14px; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; box-shadow: var(--shadow-sm); white-space: nowrap; }
        .filter-bar { display: flex; gap: 12px; margin-bottom: 1.5rem; flex-wrap: wrap; background: #fff; padding: 14px; border-radius: 14px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); align-items: center; }
        .search-container { position: relative; flex: 1; min-width: 260px; }
        .search-container .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); display: flex; }
        .search-container input { padding-left: 38px !important; }
        .legal-table { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid var(--border); box-shadow: var(--shadow-sm); }
        .legal-table th { background: #f8fafc; padding: 14px 16px; font-weight: 700; color: #334155; font-size: 13px; border-bottom: 1px solid var(--border); text-align: left; }
        .legal-table td { padding: 14px 16px; border-bottom: 1px solid var(--border); font-size: 13.5px; color: var(--text-primary); vertical-align: middle; }
        .legal-table tr:hover td { background-color: var(--bg-hover); cursor: pointer; }
        .modal-body-scroll { max-height: 68vh; overflow-y: auto; padding: 1.5rem; }
        .archive-btn-table, .restore-btn-table { background: none; border: none; padding: 6px; border-radius: 6px; cursor: pointer; display: flex; }
        .archive-btn-table { color: #475569; }
        .archive-btn-table:hover { color: var(--primary); background: var(--bg-hover); }
        .restore-btn-table { color: #1a7f4e; }
        .restore-btn-table:hover { background: #e8f7f0; }
        .archived-row td { background-color: #f8fafc; opacity: 0.75; }
        .cnr-link { display: inline-flex; align-items: center; gap: 4px; color: var(--primary); text-decoration: none; font-size: 11.5px; font-weight: 600; margin-top: 4px; }
        .cnr-link:hover { text-decoration: underline; }
      `}</style>

      {/* Header */}
      <div className="topbar">
        <div className="topbar-title">Litigation Cases</div>
        <div className="topbar-actions">
          <button className="btn" onClick={handlePrint}><LuPrinter size={15} /> Print</button>
          <button className="btn" onClick={handleExportCSV}><LuDownload size={15} /> Export</button>
          <button className="btn" onClick={() => setShowImport(true)}><LuUpload size={15} /> Import</button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><LuPlus size={16} /> New Case</button>
        </div>
      </div>

      <div className="page-content" style={{ padding: '1.25rem 0' }}>
        
        {/* Category Live Counters */}
        <div className="mini-stats-bar">
          <div className="mini-stat-pill" style={{ borderLeft: '4px solid var(--primary)' }}>
            <LuBriefcase size={15} color="var(--primary)" /> Total Checked: <span style={{ fontWeight: 800 }}>{cases.length}</span>
          </div>
          <div className="mini-stat-pill"><LuBuilding size={15} color="#1d6fa4" /> Civil: <span>{civilCount}</span></div>
          <div className="mini-stat-pill"><LuShield size={15} color="#c0392b" /> Criminal: <span>{crimCount}</span></div>
          <div className="mini-stat-pill"><LuHeart size={15} color="#ec4899" /> Family: <span>{familyCount}</span></div>
          <div className="mini-stat-pill"><LuScale size={15} color="#ea580c" /> Labour: <span>{labourCount}</span></div>
          <div className="mini-stat-pill"><LuCoins size={15} color="#0d9488" /> Consumer: <span>{consumerCount}</span></div>
          <div className="mini-stat-pill"><LuFileText size={15} color="#854d0e" /> Revenue: <span>{revenueCount}</span></div>
          <div className="mini-stat-pill"><LuFolderHeart size={15} color="#64748b" /> Other: <span>{otherCount}</span></div>
        </div>

        {/* Filters control */}
        <div className="filter-bar">
          <div className="search-container">
            <span className="search-icon"><LuSearch size={16} /></span>
            <input className="form-control" placeholder="Search case index matrix by CNR, numbers or lawsuit title..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-control" style={{ width: 190 }} value={filterClient} onChange={e => setFilterClient(e.target.value)}>
            <option value="">Filter By Client</option>
            {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer', marginLeft: 6, whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={includeArchived} onChange={e => setIncludeArchived(e.target.checked)} style={{ width: 16, height: 16, cursor: 'pointer' }} />
            Show Archived Cases
          </label>
        </div>

        {/* Main Grid Data Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" style={{ margin: '0 auto', width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div></div>
        ) : cases.length === 0 ? (
          <div className="card" style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 14 }}>No matching active legal cases registered inside this module.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Case Number / CNR</th>
                  <th>Title & Matter Details</th>
                  <th>Type</th>
                  <th>Court Venue</th>
                  <th>Client</th>
                  <th>Filing Date</th>
                  <th>Current Stage</th>
                  <th style={{ width: 80, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {cases.map(c => (
                  <tr key={c._id} onClick={() => navigate(`/advocate/cases/${c._id}`)} className={c.isArchived ? 'archived-row' : ''}>
                    <td style={{ fontWeight: 700, color: c.isArchived ? '#64748b' : 'var(--primary)' }}>
                      <div>{c.caseNumber}</div>
                      <a href={`https://ecourts.gov.in`} target="_blank" rel="noreferrer" className="cnr-link" onClick={e => e.stopPropagation()}>
                        Verify CNR <LuExternalLink size={11} />
                      </a>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{c.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>Vs. {c.opposingParty || 'Unassigned Respondent'}</div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{c.caseType}</td>
                    <td style={{ maxWidth: 190, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#475569' }}>{c.court}</td>
                    <td style={{ fontWeight: 600 }}>{c.client?.name || '—'}</td>
                    <td>{formatDate(c.filingDate)}</td>
                    <td><span className={`badge ${getStatusBadge(c.status)}`}>{c.status}</span></td>
                    <td>
                      {c.isArchived ? (
                        <button className="restore-btn-table" onClick={(e) => handleRestoreArchive(e, c._id)} title="Restore Case">
                          <LuArchiveRestore size={16} />
                        </button>
                      ) : (
                        <button className="archive-btn-table" onClick={(e) => handleArchiveClick(e, c)} title="Archive Case">
                          <LuArchive size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pop-up Dialog: Register Case */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 640, width: '90%', borderRadius: 16, border: 'none' }} onClick={e => e.stopPropagation()}>
            <div className="card-header" style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16 }}><LuBriefcase color="var(--primary)" /> Register New Litigation Record</div>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowModal(false)}><LuX size={18} /></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body-scroll">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">CNR / Unique Case Number *</label>
                    <input required className="form-control" placeholder="e.g. MHCC0100234..." value={form.caseNumber} onChange={e => set('caseNumber', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Suit Short Title / Caption *</label>
                    <input required className="form-control" placeholder="e.g. Ramesh Vs Suresh Property dispute" value={form.title} onChange={e => set('title', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Case Category Type</label>
                    <select className="form-control" value={form.caseType} onChange={e => set('caseType', e.target.value)}>
                      {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Primary Client Profile *</label>
                    <select required className="form-control" value={form.client} onChange={e => set('client', e.target.value)}>
                      <option value="">Select client profile...</option>
                      {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Court Forum Venue *</label>
                    <input required className="form-control" placeholder="e.g. District Session Court, Pune" value={form.court} onChange={e => set('court', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Filing Presentation Date</label>
                    <input type="date" className="form-control" value={form.filingDate} onChange={e => set('filingDate', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Opposing Party Name</label>
                    <input className="form-control" placeholder="Defendent Full Name" value={form.opposingParty} onChange={e => set('opposingParty', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Opposing Council Advocate</label>
                    <input className="form-control" placeholder="Opponent Lawyer Name" value={form.opposingAdvocate} onChange={e => set('opposingAdvocate', e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Lawsuit Matter Brief Notes</label>
                  <textarea className="form-control" rows={3} placeholder="Summary notes..." value={form.description} onChange={e => set('description', e.target.value)} />
                </div>
              </div>

              <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Dismiss</button>
                <button type="submit" className="btn btn-primary">File Lawsuit Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import */}
      {showImport && (
        <div className="modal-overlay" onClick={() => setShowImport(false)}>
          <div className="modal" style={{ maxWidth: 480, width: '90%', borderRadius: 16 }} onClick={e => e.stopPropagation()}>
            <div className="card-header" style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><LuUpload color="var(--primary)" /> Batch Import via CSV File</div>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowImport(false)}><LuX size={18} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ border: '2px dashed var(--border-strong)', padding: '2rem 1.5rem', borderRadius: 12, textAlign: 'center', background: '#fafafa', marginBottom: '1rem' }}>
                <LuFileText size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Upload CSV Layout</div>
                <input type="file" accept=".csv" ref={fileRef} onChange={handleImportFileChange} style={{ display: 'none' }} />
                <button type="button" className="btn btn-sm" onClick={() => fileRef.current.click()}>Select CSV File</button>
                {importFile && <div style={{ marginTop: 12, fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>Selected: {importFile.name}</div>}
              </div>

              {importPreview.length > 0 && (
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 10, background: '#f8fafc', maxHeight: 140, overflowY: 'auto' }}>
                  {importPreview.map((row, idx) => (
                    <div key={idx} style={{ fontSize: 11, borderBottom: '1px solid #e2e8f0', paddingBottom: 4, marginBottom: 4 }}>
                      <strong>{row['Case Number'] || 'N/A'}</strong> - {row['Title'] || 'Untitled'}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowImport(false)}>Cancel</button>
              <button type="button" disabled={importing || !importFile} className="btn btn-primary" onClick={handleImportSubmit}>
                Confirm Migration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Track Dialog Pop-up */}
      {showArchiveConfirm && (
        <div className="modal-overlay" onClick={() => setShowArchiveConfirm(false)}>
          <div className="modal" style={{ maxWidth: 420, width: '90%', borderRadius: 16 }} onClick={e => e.stopPropagation()}>
            <div className="modal-body" style={{ padding: '2rem 1.5rem' }}>
              <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: 46, height: 46, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                <LuArchive size={20} />
              </div>
              <div style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px', color: '#111827', textAlign: 'center' }}>केस दप्तर आर्चिव्ह करायचे का?</div>
              <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '1.25rem', lineHeight: 1.5, textAlign: 'center' }}>
                तुम्ही केस नंबर <strong>{caseToArchive?.caseNumber}</strong> आर्चिव्ह करत आहत. ऑडिट रेकॉर्डसाठी कारण लिहिणे आवश्यक आहे.
              </div>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151', display: 'block', marginBottom: '6px' }}>आर्चिव्ह करण्याचे कायदेशीर कारण *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="उदा. निकाल लागला / उच्च न्यायालयात अपील दाखल इ." 
                  value={archiveReason} 
                  onChange={e => setArchiveReason(e.target.value)}
                  style={{ width: '100%', padding: '10px' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn" style={{ flex: 1 }} onClick={() => { setShowArchiveConfirm(false); setCaseToArchive(null); }}>रद्द करा</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleConfirmArchive}>हो, आर्चिव्ह करा</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
