// ✅ FULL UPDATED CaseDetailPage.jsx

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, formatDate, getStatusBadge, formatCurrency } from '../../utils/api'
import toast from 'react-hot-toast'

const STATUSES = [
  'Filed',
  'Active',
  'Hearing',
  'Adjourned',
  'Judgment Pending',
  'Closed',
  'Dismissed'
]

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

  const [activeTab, setActiveTab] = useState('details')

  const [form, setForm] = useState({
    status: '',
    notes: '',
    judge: '',
    courtRoom: '',
    opposingParty: '',
    opposingAdvocate: ''
  })

  // ✅ LOAD DATA
  const load = async () => {

    try {

      const [cRes, hRes, dRes, fRes] = await Promise.all([
        api.get('/cases/' + id),
        api.get('/hearings', { params: { caseId: id } }),
        api.get('/documents', { params: { caseId: id } }),
        api.get('/fees', { params: { caseId: id } }),
      ])

      setC(cRes.data)
      setHearings(hRes.data)
      setDocs(dRes.data)
      setFees(fRes.data)

      setForm({
        status: cRes.data.status || '',
        notes: cRes.data.notes || '',
        judge: cRes.data.judge || '',
        courtRoom: cRes.data.courtRoom || '',
        opposingParty: cRes.data.opposingParty || '',
        opposingAdvocate: cRes.data.opposingAdvocate || ''
      })

    } catch (err) {

      console.error(err)

      toast.error('केस डेटा लोड करण्यास अपयश!')

    } finally {

      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  // ✅ FIXED UPDATE FUNCTION
  const handleUpdate = async () => {

    setSaving(true)

    try {

      const payload = {
        ...form,
        notes: form.notes?.trim() || ''
      }

      const response = await api.put(
        '/cases/' + id,
        payload
      )

      setC(response.data)

      setEditing(false)

      toast.success('Case updated successfully!')

      await load()

    } catch (err) {

      console.error(err)

      toast.error(
        err.response?.data?.message ||
        'Update failed'
      )

    } finally {

      setSaving(false)
    }
  }

  const setF = (k, v) => {
    setForm(prev => ({
      ...prev,
      [k]: v
    }))
  }

  // ✅ PDF EXPORT
  const handleExportPDF = () => {

    const win = window.open('', '_blank')

    win.document.write(`
      <html>
      <head>
        <title>Case Report</title>
        <style>
          body{
            font-family:Arial;
            padding:30px;
            color:#222;
          }

          h1{
            color:#1a4f8a;
          }

          table{
            width:100%;
            border-collapse:collapse;
            margin-top:20px;
          }

          th,td{
            border:1px solid #ddd;
            padding:8px;
          }

          th{
            background:#1a4f8a;
            color:#fff;
          }
        </style>
      </head>

      <body>

        <h1>${c.caseNumber} - ${c.title}</h1>

        <p><b>Status:</b> ${c.status}</p>
        <p><b>Case Type:</b> ${c.caseType}</p>
        <p><b>Court:</b> ${c.court}</p>
        <p><b>Judge:</b> ${c.judge || '-'}</p>
        <p><b>Client:</b> ${c.client?.name}</p>

        <h2>Notes</h2>

        <p>${c.notes || 'No Notes'}</p>

        <h2>Hearings</h2>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Purpose</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            ${
              hearings.map(h => `
                <tr>
                  <td>${formatDate(h.hearingDate)}</td>
                  <td>${h.purpose}</td>
                  <td>${h.status}</td>
                </tr>
              `).join('')
            }
          </tbody>
        </table>

      </body>
      </html>
    `)

    win.document.close()
    win.print()
  }

  // ✅ LOADER
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
      </div>
    )
  }

  // ✅ NOT FOUND
  if (!c) {
    return (
      <div className="page-content">
        <div className="empty-state">
          <div className="empty-title">
            Case not found
          </div>
        </div>
      </div>
    )
  }

  // ✅ TAB STYLE
  const tabStyle = (tab) => ({
    padding: '12px 18px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    borderBottom:
      activeTab === tab
        ? '2px solid var(--primary)'
        : '2px solid transparent',
    color:
      activeTab === tab
        ? 'var(--primary)'
        : 'var(--text-secondary)',
    fontWeight: activeTab === tab ? 700 : 500
  })

  return (

    <div className="page-wrapper">

      {/* ✅ TOPBAR */}

      <div className="topbar">

        <div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}
          >

            <button
              className="btn"
              onClick={() => navigate('/advocate/cases')}
            >
              ← Back
            </button>

            <div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}
              >

                <div
                  className="topbar-title"
                  style={{
                    fontWeight: 800,
                    fontSize: 20
                  }}
                >
                  {c.caseNumber}
                </div>

                <span className={`badge ${getStatusBadge(c.status)}`}>
                  {c.status}
                </span>

              </div>

              <div
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: 13
                }}
              >
                {c.title}
              </div>

            </div>

          </div>

        </div>

        <div
          style={{
            display: 'flex',
            gap: 10
          }}
        >

          <button
            className="btn"
            onClick={handleExportPDF}
          >
            🖨 Export PDF
          </button>

          {editing ? (
            <>
              <button
                className="btn"
                onClick={() => {
                  setEditing(false)
                  load()
                }}
              >
                Cancel
              </button>

              <button
                className="btn btn-primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => setEditing(true)}
            >
              ✏ Edit Case
            </button>
          )}

        </div>

      </div>

      {/* ✅ TABS */}

      <div
        style={{
          display: 'flex',
          gap: 5,
          borderBottom: '1px solid var(--border)',
          padding: '0 20px'
        }}
      >

        <button
          style={tabStyle('details')}
          onClick={() => setActiveTab('details')}
        >
          📋 Details
        </button>

        <button
          style={tabStyle('hearings')}
          onClick={() => setActiveTab('hearings')}
        >
          📅 Hearings ({hearings.length})
        </button>

        <button
          style={tabStyle('documents')}
          onClick={() => setActiveTab('documents')}
        >
          📄 Documents ({docs.length})
        </button>

        <button
          style={tabStyle('fees')}
          onClick={() => setActiveTab('fees')}
        >
          ₹ Fees ({fees.length})
        </button>

      </div>

      {/* ✅ CONTENT */}

      <div className="page-content">

        {/* DETAILS */}

        {activeTab === 'details' && (

          <div className="card-grid card-grid-2">

            {/* LEFT CARD */}

            <div className="card">

              <div className="card-title">
                Case Information
              </div>

              {editing ? (

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14
                  }}
                >

                  <div className="form-group">
                    <label className="form-label">
                      Status
                    </label>

                    <select
                      className="form-control"
                      value={form.status}
                      onChange={e => setF('status', e.target.value)}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Judge
                    </label>

                    <input
                      className="form-control"
                      value={form.judge}
                      onChange={e => setF('judge', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Court Room
                    </label>

                    <input
                      className="form-control"
                      value={form.courtRoom}
                      onChange={e => setF('courtRoom', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Opposing Party
                    </label>

                    <input
                      className="form-control"
                      value={form.opposingParty}
                      onChange={e => setF('opposingParty', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Opposing Advocate
                    </label>

                    <input
                      className="form-control"
                      value={form.opposingAdvocate}
                      onChange={e => setF('opposingAdvocate', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Notes
                    </label>

                    <textarea
                      className="form-control"
                      value={form.notes}
                      onChange={e => setF('notes', e.target.value)}
                      rows={5}
                    />

                  </div>

                </div>

              ) : (

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10
                  }}
                >

                  {[
                    ['Case Type', c.caseType],
                    ['Court', c.court],
                    ['Judge', c.judge || '-'],
                    ['Court Room', c.courtRoom || '-'],
                    ['Opposing Party', c.opposingParty || '-'],
                    ['Opposing Advocate', c.opposingAdvocate || '-'],
                    ['Filing Date', formatDate(c.filingDate)],
                    ['Next Hearing', formatDate(c.nextHearingDate)]
                  ].map(([label, val]) => (

                    <div
                      key={label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--border)',
                        padding: '10px 0'
                      }}
                    >

                      <span>{label}</span>

                      <span
                        style={{
                          fontWeight: 700
                        }}
                      >
                        {val}
                      </span>

                    </div>
                  ))}

                  {c.notes && (
                    <div
                      style={{
                        marginTop: 20
                      }}
                    >

                      <div
                        style={{
                          fontWeight: 700,
                          marginBottom: 8
                        }}
                      >
                        Notes
                      </div>

                      <div
                        style={{
                          background: 'var(--bg-hover)',
                          padding: 12,
                          borderRadius: 8,
                          whiteSpace: 'pre-wrap'
                        }}
                      >
                        {c.notes}
                      </div>

                    </div>
                  )}

                </div>
              )}

            </div>

            {/* RIGHT CARD */}

            <div className="card">

              <div className="card-title">
                Client Information
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >

                <div>
                  <b>Name:</b> {c.client?.name}
                </div>

                <div>
                  <b>Email:</b> {c.client?.email}
                </div>

                <div>
                  <b>Phone:</b> {c.client?.phone || '-'}
                </div>

                {c.description && (
                  <>
                    <hr />

                    <div>
                      <b>Description:</b>
                    </div>

                    <div
                      style={{
                        lineHeight: 1.6,
                        color: 'var(--text-secondary)'
                      }}
                    >
                      {c.description}
                    </div>
                  </>
                )}

              </div>

            </div>

          </div>
        )}

        {/* HEARINGS */}

        {activeTab === 'hearings' && (
          <div className="card">

            {hearings.length === 0 ? (
              <div>No hearings found</div>
            ) : (
              hearings.map(h => (
                <div
                  key={h._id}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    padding: '12px 0'
                  }}
                >
                  <div>
                    <b>{formatDate(h.hearingDate)}</b>
                  </div>

                  <div>{h.purpose}</div>

                  <div>{h.status}</div>
                </div>
              ))
            )}

          </div>
        )}

        {/* DOCUMENTS */}

        {activeTab === 'documents' && (
          <div className="card">

            {docs.length === 0 ? (
              <div>No documents uploaded</div>
            ) : (
              docs.map(d => (
                <div
                  key={d._id}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    padding: '12px 0'
                  }}
                >

                  <div>
                    <b>{d.name}</b>
                  </div>

                  <div>{d.documentType}</div>

                  <a
                    href={'/uploads/' + d.filePath}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View File
                  </a>

                </div>
              ))
            )}

          </div>
        )}

        {/* FEES */}

        {activeTab === 'fees' && (
          <div className="card">

            {fees.length === 0 ? (
              <div>No fees found</div>
            ) : (
              fees.map(f => (
                <div
                  key={f._id}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    padding: '12px 0'
                  }}
                >

                  <div>
                    <b>{f.invoiceNumber || 'N/A'}</b>
                  </div>

                  <div>{f.feeType}</div>

                  <div>{formatCurrency(f.amount)}</div>

                  <div>{f.status}</div>

                </div>
              ))
            )}

          </div>
        )}

      </div>

    </div>
  )
}