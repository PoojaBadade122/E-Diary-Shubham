import { useState, useEffect } from 'react'
import { api, getInitials, getAvatarColor } from '../../utils/api'
import toast from 'react-hot-toast'
import { LuSearch, LuUserPlus, LuUser, LuPhone, LuMail, LuFileText, LuMapPin, LuX, LuCopy, LuCircleCheck } from 'react-icons/lu'

export default function ClientsPage() {
  const [clients, setClients] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')
  const [tempPass, setTempPass] = useState('')
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', idProofType: 'Aadhaar', idProofNumber: '' })

  const load = () => {
    setLoading(true)
    api.get('/clients').then(r => { setClients(r.data); setFiltered(r.data) }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!search) { setFiltered(clients); return }
    const q = search.toLowerCase()
    setFiltered(clients.filter(c => c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q)))
  }, [search, clients])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  // 🌟 कडक फ्रंटएंड व्हॅलिडेशन लॉजिक (Strict Client-Side Validation)
  const validateForm = () => {
    // १. फोन नंबर चेक (१० अंकी आहे का?)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(form.phone)) {
      toast.error('कृपया १० अंकी वैध मोबाईल नंबर टाका!');
      return false;
    }

    // २. आधार कार्ड चेक (१२ अंकी नंबर आहे का?)
    if (form.idProofType === 'Aadhaar') {
      const aadhaarRegex = /^\d{12}$/;
      if (!aadhaarRegex.test(form.idProofNumber)) {
        toast.error('त्रुटी: आधार नंबर अचूक १२ अंकी असावा!');
        return false;
      }
    }

    // ३. पॅन कार्ड चेक (वैध फॉर्मेट ABCDE1234F आहे का?)
    if (form.idProofType === 'PAN') {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;
      if (!panRegex.test(form.idProofNumber)) {
        toast.error('त्रुटी: पॅन कार्डचा नंबर चुकीचा आहे! (उदा. ABCDE1234F)');
        return false;
      }
    }

    return true;
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // जर व्हॅलिडेशन फेल झालं तर सबमिशन थांबवा
    if (!validateForm()) return;

    try {
      const res = await api.post('/clients', form)
      setTempPass(res.data.tempPassword)
      setForm({ name: '', email: '', phone: '', address: '', idProofType: 'Aadhaar', idProofNumber: '' })
      setCopied(false)
      load()
      toast.success('Client registered successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add client')
    }
  }

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(tempPass)
    setCopied(true)
    toast.success('Password copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="page-wrapper">
      
      {/* टॉपबार */}
      <div className="topbar">
        <div className="topbar-title" style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '18px', fontWeight: 700 }}>Clients Portfolio</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Active Ledger: {filtered.length} Profiles
          </span>
        </div>
        <div className="topbar-actions">
          <div className="search-box" style={{ position: 'relative' }}>
            <span className="search-icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <LuSearch size={14} />
            </span>
            <input className="form-control" placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 34, width: 230 }} />
          </div>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setTempPass('') }} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <LuUserPlus size={15} /> Add Client
          </button>
        </div>
      </div>

      {/* मुख्य कंटेंट */}
      <div className="page-content">
        {loading && (
          <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '28px', height: '28px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
          </div>
        )}
        
        {!loading && filtered.length === 0 && (
          <div className="empty-state" style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)' }}>
            <div className="empty-icon" style={{ fontSize: '32px', marginBottom: '0.5rem' }}>👥</div>
            <div className="empty-title" style={{ fontWeight: 700 }}>No clients discovered</div>
          </div>
        )}

        <div className="card-grid card-grid-3">
          {filtered.map(c => (
            <div key={c._id} className="card" style={{ cursor: 'pointer', borderLeft: '4px solid var(--primary)' }} onClick={() => setSelected(c)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.9rem' }}>
                <div className={`avatar avatar-lg ${getAvatarColor(c.name)}`} style={{ textTransform: 'uppercase', fontWeight: 700, fontSize: '14px', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifycontent: 'center' }}>
                  {getInitials(c.name)}
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}><LuMail size={11}/> {c.email}</div>
                </div>
              </div>
              
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '5px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                <div>📞 {c.phone}</div>
                <div>🪪 <span className="badge badge-filed" style={{ padding: '2px 6px', fontSize: '10px' }}>{c.idProofType}</span> {c.idProofNumber || '—'}</div>
                <div style={{ marginTop: '4px' }}>
                  <span className="badge badge-completed">📁 {c.caseCount || 0} Cases</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inspect Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '450px' }}>
            <div className="modal-header">
              <div className="modal-title">Client Fact Sheet</div>
              <button className="btn-icon" onClick={() => setSelected(null)}><LuX size={16}/></button>
            </div>
            <div className="modal-body" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '15px' }}>
                <div className={`avatar ${getAvatarColor(selected.name)}`} style={{ width: 50, height: 50, fontSize: 18, fontWeight: 700, borderRadius: '50%', display: 'flex', alignItems: 'center', justifycontent: 'center' }}>{getInitials(selected.name)}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{selected.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selected.email}</div>
                </div>
              </div>
              
              {[
                { label: 'Phone Number', val: selected.phone },
                { label: 'Address', val: selected.address || '—' },
                { label: 'ID Proof Type', val: selected.idProofType },
                { label: 'ID Number', val: selected.idProofNumber || '—' },
                { label: 'Total Cases', val: selected.caseCount || 0 }
              ].map((item) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontWeight: 600 }}>{item.val}</span>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '480px' }}>
            <div className="modal-header">
              <div className="modal-title">Add New Client</div>
              <button className="btn-icon" onClick={() => setShowModal(false)}><LuX size={16}/></button>
            </div>
            
            {tempPass ? (
              <div className="modal-body" style={{ padding: '1.5rem', textAlign: 'center' }}>
                <div className="badge badge-active" style={{ width: '44px', height: '44px', borderRadius: '50%', marginBottom: '10px' }}><LuCircleCheck size={22} /></div>
                <h3 style={{ fontWeight: 700 }}>Account Provisioned</h3>
                <div style={{ background: 'var(--bg-hover)', borderRadius: 'var(--radius-md)', padding: '1.25rem', margin: '1.25rem 0', border: '1px dashed var(--border-strong)' }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--primary)', letterSpacing: 4, fontFamily: 'monospace' }}>{tempPass}</div>
                  <button type="button" className="btn btn-sm" onClick={handleCopyPassword} style={{ background: '#fff', fontSize: '11px', marginTop: '8px' }}><LuCopy size={12}/> {copied ? 'Copied!' : 'Copy Password'}</button>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { setShowModal(false); setTempPass('') }}>Done</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="modal-body" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-control" placeholder="Client full name" value={form.name} onChange={e => set('name', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      {/* 🌟 फोन नंबरसाठी इनपुट लिमिटेशन्स लावले */}
                      <label className="form-label">Phone *</label>
                      <input 
                        className="form-control" 
                        type="tel"
                        maxLength="10"
                        placeholder="10 अंकी मोबाईल नंबर" 
                        value={form.phone} 
                        onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} // फक्त नंबर टाईप होऊ देईल
                        required 
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input className="form-control" type="email" placeholder="client@email.com" value={form.email} onChange={e => set('email', e.target.value)} required />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">ID Proof Type</label>
                      <select className="form-control" value={form.idProofType} onChange={e => { set('idProofType', e.target.value); set('idProofNumber', ''); }} style={{ background: '#fff' }}>
                        <option value="Aadhaar">Aadhaar Card (१२ अंक)</option>
                        <option value="PAN">PAN Card (ABCDE1234F)</option>
                        <option value="VoterID">Voter ID</option>
                        <option value="DrivingLicense">Driving License</option>
                        <option value="Other">Other Document</option>
                      </select>
                    </div>
                    <div className="form-group">
                      {/* 🌟 ओळखपत्राच्या प्रकारानुसार मॅक्सिमम लेंथ आणि प्लेसहोल्डर बदलेल */}
                      <label className="form-label">ID Document Number</label>
                      <input 
                        className="form-control" 
                        maxLength={form.idProofType === 'Aadhaar' ? '12' : form.idProofType === 'PAN' ? '10' : '30'}
                        placeholder={form.idProofType === 'Aadhaar' ? '12 अंकी नंबर' : form.idProofType === 'PAN' ? 'ABCDE1234F' : 'Enter Serial No'} 
                        value={form.idProofNumber} 
                        onChange={e => set('idProofNumber', form.idProofType === 'Aadhaar' ? e.target.value.replace(/\D/g, '') : e.target.value.toUpperCase())} 
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <textarea className="form-control" placeholder="Enter complete geographic details..." rows="2" value={form.address} onChange={e => set('address', e.target.value)} style={{ resize: 'none', minHeight: '65px' }} />
                  </div>
                </div>
                
                <div className="modal-footer">
                  <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Commit Registry</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
