import { useState, useEffect, useRef } from 'react'
import { api, formatDate } from '../../utils/api'
import toast from 'react-hot-toast'
import { LuSearch, LuUpload, LuFileText, LuX, LuTrash2, LuEye, LuShare2 } from 'react-icons/lu'

const DOC_TYPES = ['Plaint', 'Written Statement', 'Evidence', 'Court Order', 'FIR', 'Agreement', 'ID Proof', 'Other']

function fileIcon(mime = '') {
  if (mime.includes('pdf')) return '📄'
  if (mime.includes('image')) return '🖼'
  if (mime.includes('word') || mime.includes('doc')) return '📝'
  return '📋'
}

function fileSize(bytes = 0) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState([])
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filterCase, setFilterCase] = useState('')
  const [filterType, setFilterType] = useState('')
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({ caseId: '', name: '', documentType: 'Other', description: '', isSharedWithClient: false })
  const [file, setFile] = useState(null)
  const fileRef = useRef()

  const load = () => {
    const params = {}
    if (filterCase) params.caseId = filterCase
    api.get('/documents', { params }).then(r => {
      let data = r.data
      if (filterType) data = data.filter(d => d.documentType === filterType)
      setDocs(data)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filterCase, filterType])
  useEffect(() => { api.get('/cases').then(r => setCases(r.data)) }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) return toast.error('Please select a file to execute registry')
    
    // फाईल साईज व्हॅलिडेशन (मॅक्सिमम १० MB)
    if (file.size > 10 * 1024 * 1024) {
      return toast.error('त्रुटी: फाईल १० MB पेक्षा मोठी नसावी!')
    }

    setUploading(true)
    try {
      const fd = new FormData()
      
      // ⚖️ कायदेशीर फॉलबॅक: नाव रिकामे असल्यास मूळ फाईलचे नाव डिस्प्ले नेम म्हणून सेट करा
      const documentName = form.name.trim() || file.name.split('.')[0]
      
      fd.append('caseId', form.caseId)
      fd.append('name', documentName)
      fd.append('documentType', form.documentType)
      fd.append('description', form.description)
      fd.append('isSharedWithClient', form.isSharedWithClient)
      fd.append('file', file)

      await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Document encrypted and uploaded!')
      setShowModal(false)
      setFile(null)
      setForm({ caseId: '', name: '', documentType: 'Other', description: '', isSharedWithClient: false })
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally { setUploading(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document from the legal vault?')) return
    try {
      await api.delete('/documents/' + id)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Deletion operation failed')
    }
  }

  return (
    <div className="page-wrapper">
      
      {/* तुमच्या प्रिमियम थिमला मॅप करणारा टॉपबार */}
      <div className="topbar">
        <div className="topbar-title" style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '18px', fontWeight: 700 }}>Legal Vault</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Case Documents Registry
          </span>
        </div>
        <div className="topbar-actions" style={{ display: 'flex', gap: '8px' }}>
          <select className="form-control" style={{ width: 190, background: '#fff' }} value={filterCase} onChange={e => setFilterCase(e.target.value)}>
            <option value="">All Cases (सर्व केसेस)</option>
            {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber} — {c.title}</option>)}
          </select>
          <select className="form-control" style={{ width: 140, background: '#fff' }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="">All Types (सर्व प्रकार)</option>
            {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <LuUpload size={14}/> Upload Document
          </button>
        </div>
      </div>

      {/* मुख्य दस्तऐवज टेबल विभाग */}
      <div className="page-content">
        {loading && (
          <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '28px', height: '28px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
          </div>
        )}
        
        <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-lg)' }}>
          <div className="table-wrapper" style={{ margin: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: 'var(--bg-hover)' }}>
                <tr>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Document</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Case</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Type</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Uploaded</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Size</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Shared</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!loading && docs.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state" style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fff' }}>
                        <div className="empty-icon" style={{ fontSize: '36px', marginBottom: '8px', opacity: 0.5 }}>📂</div>
                        <div className="empty-title" style={{ fontWeight: 700 }}>No documents secured</div>
                        <div className="empty-sub" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{filterType ? 'Try different type filters' : 'Upload records to begin tracking.'}</div>
                      </div>
                    </td>
                  </tr>
                )}
                {docs.map(d => (
                  <tr key={d._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 22, background: 'var(--bg-page)', padding: '6px', borderRadius: '8px', display: 'flex' }}>{fileIcon(d.mimeType)}</span>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>{d.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.originalName}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 12 }}>
                      <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{d.case?.caseNumber || 'N/A'}</div>
                      <div style={{ color: 'var(--text-secondary)', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.case?.title}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className="badge badge-filed" style={{ fontSize: '10px', padding: '3px 8px', fontWeight: 600 }}>{d.documentType}</span>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{formatDate(d.createdAt)}</td>
                    <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{fileSize(d.fileSize)}</td>
                    <td style={{ padding: '14px 16px' }}>
                      {d.isSharedWithClient ? <span className="badge badge-active" style={{ fontSize: '10px' }}>✅ Portal Open</span> : <span className="badge badge-closed" style={{ fontSize: '10px' }}>🔒 Restrained</span>}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifycontent: 'end' }}>
                        <a href={'/uploads/' + d.filePath} target="_blank" rel="noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <LuEye size={12}/> View
                        </a>
                        <button className="btn btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger)', background: 'var(--danger-bg)' }} onClick={() => handleDelete(d._id)}>
                          <LuTrash2 size={12}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 📑 अपलोड डॉक्युमेंट मोडल शीट */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '480px' }}>
            <div className="modal-header">
              <div className="modal-title" style={{ fontWeight: 700 }}>Secure Legal Vault Storage</div>
              <button className="btn-icon" onClick={() => setShowModal(false)}><LuX size={16}/></button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="modal-body" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                
                <div className="form-group">
                  <label className="form-label">Associated Case Reference *</label>
                  <select className="form-control" value={form.caseId} onChange={e => set('caseId', e.target.value)} required style={{ background: '#fff' }}>
                    <option value="">-- Choose Registered Case Profile --</option>
                    {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber} — {c.title}</option>)}
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Select File * (PDF, DOCX, Images — Max 10MB)</label>
                  <input ref={fileRef} className="form-control" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files[0])} required style={{ background: '#fff', padding: '6px 12px' }} />
                </div>
                
                <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Display Vault Name</label>
                    <input className="form-control" placeholder="e.g. Certified Order Copy" value={form.name} onChange={e => set('name', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Document Category Type</label>
                    <select className="form-control" value={form.documentType} onChange={e => set('documentType', e.target.value)} style={{ background: '#fff' }}>
                      {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Case File Description / Notes</label>
                  <textarea className="form-control" placeholder="Add specific ledger notes..." rows="2" value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'none', minHeight: '60px' }} />
                </div>
                
                <div className="badge badge-scheduled" style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '10px', whiteSpace: 'normal', textAlign: 'left', cursor: 'pointer' }}>
                  <input type="checkbox" id="shareClient" checked={form.isSharedWithClient} onChange={e => set('isSharedWithClient', e.target.checked)} style={{ width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }} />
                  <label htmlFor="shareClient" style={{ margin: 0, cursor: 'pointer', fontSize: '11.5px', fontWeight: 600, color: 'var(--info)' }}>
                    <LuShare2 size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }}/> 
                    Authorize client portal access (Share Document)
                  </label>
                </div>
              </div>
              
              {/* फिक्स: इथून पुढचा कट झालेला भाग आणि सबमिट बटनाचा लेआउट अचूक जोडला आहे */}
              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)} disabled={uploading}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {uploading ? (
                    <>
                      <div className="spinner" style={{ width: '12px', height: '12px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></div>
                      Encrypting...
                    </>
                  ) : (
                    'Commit File'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
