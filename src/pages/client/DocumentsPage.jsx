import { useState, useEffect } from 'react'
import { api, formatDate } from '../../utils/api'
import toast from 'react-hot-toast'
// ⚖️ दस्तऐवज डाउनलोडसाठी प्रिमियम आयकॉन्स
import { LuFileText, LuDownload, LuEye, LuFolder, LuCalendar, LuLayers } from 'react-icons/lu'

function fileIcon(mime = '') {
  if (mime.includes('pdf')) return '📄'
  if (mime.includes('image')) return '🖼'
  if (mime.includes('word') || mime.includes('doc')) return '📝'
  return '📋'
}

function fileIconBg(mime = '') {
  if (mime.includes('pdf')) return '#fdecea' // Light red for PDF
  if (mime.includes('image')) return '#e8f0fa' // Light blue for Image
  return '#f3f4f6' // Light gray fallback
}

function fileIconColor(mime = '') {
  if (mime.includes('pdf')) return '#dc2626'
  if (mime.includes('image')) return '#1a4f8a'
  return '#4b5563'
}

function fileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function ClientDocumentsPage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/documents')
      .then(r => setDocs(r.data))
      .catch(() => toast.error('दस्तऐवज भांडार सिंक्रोनाइझेशन अपयशी!'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-page)' }}>
      <style>{`
        .vault-row-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 8px;
        }
        .vault-row-card:hover {
          background-color: var(--bg-hover);
          transform: translateX(4px);
        }
        .vault-row-card:last-child {
          border-bottom: none;
        }
      `}</style>

      {/* Glassmorphic Topbar Layout */}
      <div className="topbar" style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '1.25rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>My Documents Vault</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 500 }}>
            Secure Document Storage · Case records authorized by your legal counsel.
          </div>
        </div>
      </div>

      {/* Main Workspace Sheet Content Container */}
      <div className="page-content" style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        {loading && (
          <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '32px', height: '32px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
          </div>
        )}

        {!loading && docs.length === 0 && (
          <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 2rem', background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)' }}>
            <div style={{ fontSize: '42px', marginBottom: '8px' }}>📄</div>
            <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>No shared vault records</div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '4px' }}>Your advocate hasn't uploaded or authorized any shared discovery materials yet.</div>
          </div>
        )}

        {!loading && docs.length > 0 && (
          <div className="card" style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-lg)', background: '#fff', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
            {docs.map((d) => (
              <div key={d._id} className="vault-row-card">
                
                {/* 🎨 प्रिमियम बदल १: फाइल आयकॉनसाठी सुंदर रंगीत गोलाकार कडा */}
                <div style={{ 
                  fontSize: '22px', 
                  background: fileIconBg(d.mimeType), 
                  color: fileIconColor(d.mimeType), 
                  width: '46px', 
                  height: '46px', 
                  borderRadius: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.02)'
                }}>
                  {fileIcon(d.mimeType)}
                </div>

                {/* दस्तऐवज मजकूर तपशील */}
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{d.name}</div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>
                    <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, fontSize: '10.5px' }}>{d.documentType}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--text-secondary)' }}><LuFolder size={11}/> {d.case?.caseNumber} — {d.case?.title}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><LuCalendar size={11}/> {formatDate(d.createdAt)}</span>
                  </div>
                </div>

                {/* फाईल साईज */}
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginRight: '12px', background: 'var(--bg-page)', padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                  {fileSize(d.fileSize)}
                </div>

                {/* ⬇ प्रिमियम डाऊनलोड अ‍ॅक्शन बटण */}
                <a 
                  href={`/uploads/${d.filePath}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="btn btn-sm btn-primary" 
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', height: '34px', padding: '0 14px', borderRadius: '8px', fontWeight: 600 }}
                >
                  <LuDownload size={13}/> Download
                </a>

              </div>
            ))}
          </div>
        )}
        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
