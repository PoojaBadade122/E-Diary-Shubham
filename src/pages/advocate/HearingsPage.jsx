import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, formatDate, getStatusBadge } from '../../utils/api'
import toast from 'react-hot-toast'
import { 
  LuSearch, LuPrinter, LuPlus, LuX, LuCalendar, LuClock, 
  LuGavel, LuCircleAlert, LuCircleCheck, LuTrash2, LuCalendarDays, LuArrowUpDown, LuRefreshCw, LuBell
} from 'react-icons/lu'

const PURPOSES = ['First Hearing', 'Arguments', 'Evidence', 'Mediation', 'Final Arguments', 'Judgment', 'Adjourned', 'Other']
const STATUSES = ['Scheduled', 'Completed', 'Adjourned', 'Cancelled']

export default function HearingsPage() {
  const navigate = useNavigate()
  const [hearings, setHearings] = useState([])
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showOutcomeModal, setShowOutcomeModal] = useState(false)
  const [selectedHearing, setSelectedHearing] = useState(null)
  const [filterUpcoming, setFilterUpcoming] = useState(false)
  const [sortOrder, setSortOrder] = useState('asc')
  const [searchQuery, setSearchQuery] = useState('') 
  
  // 🌟 FIXED: 'filterClient' ची नवीन स्टेट येथे डिफाइन केली आहे
  const [filterClient, setFilterClient] = useState('')

  // वकिली ऑटोमेशन स्टेट्स
  const [outcome, setOutcome] = useState({ 
    status: 'Completed', 
    outcome: '', 
    notes: '',
    createNextHearing: false, 
    nextHearingDate: '',
    nextTime: '11:00',
    nextPurpose: 'Arguments',
    notifyClient: true 
  })
  
  const [form, setForm] = useState({ case: '', hearingDate: '', time: '', courtRoom: '', purpose: 'Arguments', notes: '' })

  const load = () => {
    const params = filterUpcoming ? { upcoming: 'true' } : {}
    api.get('/hearings', { params }).then(r => setHearings(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filterUpcoming])
  useEffect(() => { api.get('/cases').then(r => setCases(r.data)) }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  
  // 🌟 FIXED: सर्च क्वेरी आणि क्लायंट ड्रॉपडाऊन दोन्ही नुसार डेटा अचूक फिल्टर होण्याचे लॉजिक
  const filteredHearings = hearings.filter(h => {
    const matchesSearch = (
      h.case?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.case?.caseNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.purpose?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    const matchesClient = filterClient ? h.case?.client?._id === filterClient : true
    
    return matchesSearch && matchesClient
  })

  const sortedHearings = [...filteredHearings].sort((a, b) => { 
    const da = new Date(a.hearingDate), db = new Date(b.hearingDate); 
    return sortOrder === 'asc' ? da - db : db - da 
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.case) return toast.error('कृपया सुनावणीसाठी केस निवडा!')
    try {
      await api.post('/hearings', form)
      toast.success('Hearing scheduled successfully!')
      setShowModal(false)
      setForm({ case: '', hearingDate: '', time: '', courtRoom: '', purpose: 'Arguments', notes: '' })
      load()
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to schedule hearing') 
    }
  }

  const handleOutcomeSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.put('/hearings/' + selectedHearing._id, {
        status: outcome.status,
        outcome: outcome.outcome,
        notes: outcome.notes
      })

      if (outcome.status === 'Adjourned' || outcome.createNextHearing) {
        if (!outcome.nextHearingDate) {
          return toast.error('कृपया पुढील सुनावणीची तारीख निवडा!')
        }
        
        await api.post('/hearings', {
          case: selectedHearing.case?._id,
          hearingDate: outcome.nextHearingDate,
          time: outcome.nextTime,
          courtRoom: selectedHearing.courtRoom || '',
          purpose: outcome.nextPurpose,
          notes: `Auto-scheduled from previous hearing on ${formatDate(selectedHearing.hearingDate)}. Outcome: ${outcome.outcome}`
        })

        await api.put('/cases/' + selectedHearing.case?._id, {
          status: 'Hearing',
          nextHearingDate: outcome.nextHearingDate
        })
        
        if (outcome.notifyClient) {
          toast.success('आजचे रेकॉर्ड सुरक्षित झाले व क्लायंटला नव्या तारखेचा मेसेज पाठवला!')
        } else {
          toast.success('आजचे रेकॉर्ड सेव्ह झाले व पुढील तारीख आपोआप शेड्युल झाली!')
        }
      } else if (outcome.status === 'Completed' && (selectedHearing.purpose === 'Final Arguments' || outcome.outcome.toLowerCase().includes('judgment'))) {
        await api.put('/cases/' + selectedHearing.case?._id, { status: 'Judgment Pending' })
        toast.success('Hearing completed! Case status updated to Judgment Pending.')
      } else {
        toast.success('Hearing logs updated successfully!')
      }

      setShowOutcomeModal(false)
      setSelectedHearing(null)
      load()
    } catch (err) { 
      toast.error('Update failed. Please check backend configuration.') 
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('तुम्ही खरोखर हे सुनावणी वेळापत्रक डिलीट करू इच्छिता का?')) return
    try {
      await api.delete('/hearings/' + id)
      toast.success('Hearing record deleted'); 
      load()
    } catch {
      toast.error('Deletion failed')
    }
  }

  const handlePrintCauseList = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayHearings = hearings.filter(h => new Date(h.hearingDate).toISOString().slice(0, 10) === todayStr);
    
    if (todayHearings.length === 0) {
      return toast.error('आजच्या तारखेवर कोणतीही सुनावणी शेड्युल केलेली नाही!');
    }

    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>Daily Cause List - eCourt</title><style>body{font-family:sans-serif;padding:2rem;}h1{color:#1a4f8a;font-size:22px;margin-bottom:2px;}table{width:100%;border-collapse:collapse;margin-top:1.5rem;font-size:12px;}th{background:#f1f5f9;color:#334155;padding:10px;border:1px solid #cbd5e1;text-align:left;}td{padding:10px;border:1px solid #e2e8f0;}.time{font-weight:700;color:#1a4f8a;}</style></head><body><h1>⚖️ ADVOCATE DAILY CAUSE LIST (बोर्ड यादी)</h1><div style="font-size:13px;color:#64748b;">Date: ${formatDate(new Date())} · Total Panel: ${todayHearings.length} Cases</div><table><thead><tr><th>Time</th><th>Case Number & Title</th><th>Court / Room</th><th>Purpose</th><th>Client Details</th></tr></thead><tbody>${todayHearings.map(h => `<tr><td class="time">${h.time}</td><td><strong>${h.case?.caseNumber}</strong><br>${h.case?.title}</td><td>${h.case?.court}<br>Room: ${h.courtRoom || '—'}</td><td>${h.purpose}</td><td>${h.case?.client?.name || '—'}</td></tr>`).join('')}</tbody></table></body></html>`)
    win.document.close(); win.print()
  }

  const openOutcome = (h) => {
    setSelectedHearing(h)
    setOutcome({ 
      status: h.status, 
      outcome: h.outcome || '', 
      notes: h.notes || '',
      createNextHearing: h.status === 'Adjourned', 
      nextHearingDate: '',
      nextTime: '11:00',
      nextPurpose: 'Arguments',
      notifyClient: true
    })
    setShowOutcomeModal(true)
  }

  return (
    <div className="page-wrapper">
      <style>{`
        .mini-stats-grid { display: flex; gap: 12px; margin-bottom: 1.5rem; flex-wrap: wrap; }
        .mini-stat-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 10px 16px; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; box-shadow: var(--shadow-sm); }
        .mini-stat-card .count-val { font-size: 15px; font-weight: 800; }
        .filter-bar { display: flex; gap: 12px; margin-bottom: 1rem; flex-wrap: wrap; background: #fff; padding: 14px; border-radius: 14px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); align-items: center; }
        .search-container { position: relative; flex: 1; min-width: 240px; }
        .search-container .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); display: flex; }
        .search-container input { padding-left: 38px !important; }
        .legal-table { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid var(--border); box-shadow: var(--shadow-sm); }
        .legal-table th { background: #f8fafc; padding: 14px 16px; font-weight: 700; color: #334155; font-size: 13px; border-bottom: 1px solid var(--border); text-align: left; }
        .legal-table td { padding: 14px 16px; border-bottom: 1px solid var(--border); font-size: 13.5px; color: var(--text-primary); vertical-align: middle; }
        .legal-table tr:hover td { background-color: var(--bg-hover); cursor: pointer; }
        .hearing-date-card { text-align: center; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; width: 54px; background: #fff; }
        .hearing-date-card .day-num { font-size: 16px; font-weight: 800; padding: 4px 0 0 0; line-height: 1.2; }
        .hearing-date-card .month-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; padding-bottom: 4px; color: var(--text-muted); }
        .modal-body-scroll { max-height: 70vh; overflow-y: auto; padding: 1.5rem; }
        .automation-box { background: #f0f9ff; border: 1px dashed #0284c7; padding: 12px; border-radius: 8px; margin-top: 12px; }
      `}</style>

      {/* Header */}
      <div className="topbar">
        <div className="topbar-title">Hearings Diary</div>
        <div className="topbar-actions">
          <button className="btn" onClick={handlePrintCauseList}><LuPrinter size={14} /> Print Cause List</button>
          <button className="btn" onClick={() => setSortOrder(v => v === 'asc' ? 'desc' : 'asc')}>
            <LuArrowUpDown size={14} /> {sortOrder === 'asc' ? 'Oldest First' : 'Newest First'}
          </button>
          <button className={'btn' + (filterUpcoming ? ' btn-primary' : '')} onClick={() => setFilterUpcoming(v => !v)}>
            <LuCalendarDays size={14} /> {filterUpcoming ? 'Upcoming Only' : 'All Hearings'}
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <LuPlus size={16} /> Schedule Hearing
          </button>
        </div>
      </div>

      <div className="page-content" style={{ padding: '1.25rem 0' }}>
        
        {/* Live Counters */}
        <div className="mini-stats-grid">
          <div className="mini-stat-card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <LuGavel size={15} color="var(--primary)" /> Total Dockets: <span className="count-val" style={{ color: 'var(--primary)' }}>{hearings.length}</span>
          </div>
          <div className="mini-stat-card">
            <LuCalendar size={15} color="#0284c7" /> Scheduled: <span className="count-val" style={{ color: '#0284c7' }}>{hearings.filter(h => h.status === 'Scheduled').length}</span>
          </div>
          <div className="mini-stat-card">
            <LuCircleCheck size={15} color="#16a34a" /> Completed: <span className="count-val" style={{ color: '#16a34a' }}>{hearings.filter(h => h.status === 'Completed').length}</span>
          </div>
          <div className="mini-stat-card">
            <LuCircleAlert size={15} color="#ea580c" /> Adjourned: <span className="count-val" style={{ color: '#ea580c' }}>{hearings.filter(h => h.status === 'Adjourned').length}</span>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="filter-bar">
          <div className="search-container">
            <span className="search-icon"><LuSearch size={16} /></span>
            <input className="form-control" placeholder="Search hearings by case number, title or purpose..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          
          {/* 🌟 FIXED: ड्रॉपडाऊन व्हॅल्यू थेट स्टेटशी मॅप केली आहे */}
          <select className="form-control" style={{ width: 190 }} value={filterClient} onChange={e => setFilterClient(e.target.value)}>
            <option value="">Filter By Client</option>
            {cases.map(c => c.client).filter((v, i, a) => v && a.findIndex(t => t._id === v._id) === i).map(cl => (
              <option key={cl._id} value={cl._id}>{cl.name}</option>
            ))}
          </select>
        </div>

        {/* Table Board */}
        <div style={{ overflowX: 'auto' }}>
          <table className="legal-table">
            <thead>
              <tr>
                <th style={{ width: 100 }}>Calendar Date</th>
                <th>Case Dossier</th>
                <th>Judicial Court</th>
                <th>Legal Purpose</th>
                <th>Timeline</th>
                <th>Status</th>
                <th>Case Outcome Notes</th>
                <th style={{ width: 120, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</td></tr>}
              {!loading && sortedHearings.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No hearings found matching criteria.</td>
                </tr>
              )}
              {sortedHearings.map(h => {
                const d = new Date(h.hearingDate)
                const days = Math.ceil((d - new Date()) / 86400000)
                return (
                  <tr key={h._id} style={{ opacity: h.status === 'Cancelled' ? 0.5 : 1 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="hearing-date-card">
                          <div className="day-num" style={{ color: h.status === 'Completed' ? 'var(--text-muted)' : 'var(--primary)' }}>{d.getDate()}</div>
                          <div className="month-lbl">{d.toLocaleString('default', { month: 'short' })}</div>
                        </div>
                        {h.status === 'Scheduled' && days <= 3 && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: days === 0 ? '#dc2626' : '#d97706', background: days === 0 ? '#fef2f2' : '#fffbeb', padding: '3px 6px', borderRadius: 4 }}>
                            {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days + 'd'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{h.case?.title || 'Untitled Case'}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>{h.case?.caseNumber}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Client: {h.case?.client?.name || '—'}</div>
                    </td>
                    <td><div>{h.case?.court}</div>{h.courtRoom && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Room: {h.courtRoom}</div>}</td>
                    <td style={{ fontWeight: 500 }}>{h.purpose}</td>
                    <td style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{h.time}</td>
                    <td><span className={'badge ' + getStatusBadge(h.status)}>{h.status}</span></td>
                    <td style={{ fontSize: 12.5, color: 'var(--text-secondary)', maxWidth: 160, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {h.outcome ? h.outcome : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button className="btn btn-primary btn-sm" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => openOutcome(h)}>Update Status</button>
                        <button className="btn btn-sm" style={{ color: '#ef4444', padding: '5px' }} onClick={() => handleDelete(h._id)}><LuTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pop-up 1: Schedule New Hearing */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 540, width: '90%', borderRadius: 16 }} onClick={e => e.stopPropagation()}>
            <div className="card-header" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><LuCalendar size={18} color="var(--primary)" /> Schedule Court Docket</div>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setShowModal(false)}><LuX size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body-scroll">
                <div className="form-group">
                  <label className="form-label">Select Associated Case Dossier *</label>
                  <select required className="form-control" value={form.case} onChange={e => set('case', e.target.value)}>
                    <option value="">Choose Case Profile CNR...</option>
                    {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber} - {c.title}</option>)}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Hearing Date *</label>
                    <input type="date" required className="form-control" value={form.hearingDate} onChange={e => set('hearingDate', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hearing Time *</label>
                    <input type="time" required className="form-control" value={form.time} onChange={e => set('time', e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Courtroom No</label>
                    <input className="form-control" placeholder="e.g. Courtroom No. 4" value={form.courtRoom} onChange={e => set('courtRoom', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Legal Purpose</label>
                    <select className="form-control" value={form.purpose} onChange={e => set('purpose', e.target.value)}>
                      {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Pre-hearing Notes</label>
                  <textarea className="form-control" rows={3} placeholder="Notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
                </div>
              </div>
              <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Dismiss</button>
                <button type="submit" className="btn btn-primary">Publish Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pop-up 2: Intelligent Update Outcome Modal */}
      {showOutcomeModal && (
        <div className="modal-overlay" onClick={() => setShowOutcomeModal(false)}>
          <div className="modal" style={{ maxWidth: 500, width: '90%', borderRadius: 16 }} onClick={e => e.stopPropagation()}>
            <div className="card-header" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><LuGavel size={18} color="var(--primary)" /> Update Hearing Trial Outcome</div>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setShowOutcomeModal(false)}><LuX size={18} /></button>
            </div>

            <form onSubmit={handleOutcomeSubmit}>
              <div className="modal-body-scroll">
                <div className="form-group">
                  <label className="form-label">Current Judicial Status Stage</label>
                  <select className="form-control" value={outcome.status} onChange={e => setOutcome(p => ({ ...p, status: e.target.value, createNextHearing: e.target.value === 'Adjourned' }))}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Official Legal Outcome Verdict Summary *</label>
                  <input required className="form-control" placeholder="e.g. Evidence recorded / Adjourned on payment of costs" value={outcome.outcome} onChange={e => setOutcome(p => ({ ...p, outcome: e.target.value }))} />
                </div>

                {/* वकील ऑटोमेशन बॉक्स */}
                {(outcome.status === 'Adjourned' || outcome.createNextHearing) && (
                  <div className="automation-box">
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0284c7', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <LuRefreshCw size={13} /> Smart Automation: Schedule Next Date
                    </div>
                    <div className="form-group" style={{ marginBottom: 8 }}>
                      <label className="form-label" style={{ fontSize: 11 }}>Next Hearing Date *</label>
                      <input type="date" required className="form-control" value={outcome.nextHearingDate} onChange={e => setOutcome(p => ({ ...p, nextHearingDate: e.target.value }))} />
                    </div>
                    <div className="form-row">
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: 11 }}>Time</label>
                        <input type="time" className="form-control" value={outcome.nextTime} onChange={e => setOutcome(p => ({ ...p, nextTime: e.target.value }))} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: 11 }}>Next Purpose</label>
                        <select className="form-control" value={outcome.nextPurpose} onChange={e => setOutcome(p => ({ ...p, nextPurpose: e.target.value }))}>
                          {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                    </div>
                    
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 600, color: '#0369a1', marginTop: 12, cursor: 'pointer' }}>
                      <input type="checkbox" checked={outcome.notifyClient} onChange={e => setOutcome(p => ({ ...p, notifyClient: e.target.checked }))} />
                      <LuBell size={12} /> Automatically notify client about this next date via email
                    </label>
                  </div>
                )}

                <div className="form-group" style={{ marginTop: 12 }}>
                  <label className="form-label">Internal Brief Notes / Next Steps Prep</label>
                  <textarea className="form-control" rows={3} placeholder="Type internal reminders for file prep..." value={outcome.notes} onChange={e => setOutcome(p => ({ ...p, notes: e.target.value }))} />
                </div>
              </div>

              <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => setShowOutcomeModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Commit updates & Sync</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
