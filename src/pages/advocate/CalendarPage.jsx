import { useState, useEffect } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import { api, formatDate } from '../../utils/api'
import toast from 'react-hot-toast'
import { LuCalendar, LuX, LuClock, LuGavel, LuBuilding, LuActivity, LuInfo } from 'react-icons/lu'

export default function ClientCalendarPage() {
  const [hearings, setHearings] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // प्रिमियम ब्रँड कलर्स मॅपिंग (Luxury Theme Colors)
  const STATUS_COLORS = {
    Scheduled: '#1a4f8a', // Royal Blue
    Completed: '#1a7f4e', // Emerald Green
    Adjourned: '#b45309', // Amber Gold
    Cancelled: '#c0392b', // Crimson Red
  }

  // हलके बॅकग्राउंड कलर्स इनलाइन बॅजेससाठी (Light Opacity Backgrounds)
  const STATUS_BG_LIGHT = {
    Scheduled: '#e8f0fa',
    Completed: '#e8f7f0',
    Adjourned: '#fef3c7',
    Cancelled: '#fdecea',
  }

  useEffect(() => {
    api
      .get('/hearings')
      .then(r => setHearings(r.data))
      .catch(() => toast.error('कॅलेंडर बोर्ड लोड करण्यास अपयश!'))
      .finally(() => setLoading(false))
  }, [])

  const events = hearings.map(h => {
    let eventDate = '';
    if (h.hearingDate) {
      eventDate = typeof h.hearingDate === 'string' && h.hearingDate.includes('T') 
        ? h.hearingDate.split('T')[0] 
        : new Date(h.hearingDate).toISOString().split('T')[0];
    }

    return {
      id: h._id,
      title: (h.case?.caseNumber || '') + ' · ' + (h.time || ''),
      date: eventDate,
      backgroundColor: 'transparent', // CSS इव्हेंट कंटेंट हँडल करेल
      borderColor: 'transparent',
      extendedProps: { hearing: h },
    }
  })

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      
      {/* 🔮 प्रिमियम हेडर टॉपबार */}
      <div className="topbar" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)', background: '#fff' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>Hearing Calendar</div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '2px' }}>
            Interactive court listing timeline matrix and case boards.
          </span>
        </div>
      </div>

      <div className="page-content" style={{ padding: '1.5rem', maxWidth: '1300px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* 🎨 प्रिमियम कलर लेजंड पट्टी (SaaS Status Indicator Row) */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', background: '#fff', padding: '10px 16px', borderRadius: '10px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, display: 'inline-block' }}></span>
              {status}
            </div>
          ))}
        </div>

        {/* 📅 मुख्य कॅलेंडर बोर्ड कार्ड */}
        <div className="card" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: '#fff', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)' }}>
          {loading ? (
            <div className="page-loader" style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
              <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)', width: '32px', height: '32px', borderRadius: '50%', borderStyle: 'solid', borderWidth: '3px', animation: 'spin 1s linear infinite' }}></div>
            </div>
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin]}
              initialView="dayGridMonth"
              height="auto"
              contentHeight="auto"
              expandRows={true}
              stickyHeaderDates={true}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek',
              }}
              events={events}
              eventClick={info => {
                setSelectedEvent(info.event.extendedProps.hearing)
                setShowModal(true)
              }}
              // 🌟 प्रिमियम बदल: कॅलेंडरच्या आत इव्हेंट्सचे डिझाईन देखणे बनवले
              eventContent={arg => {
                const currentStatus = arg.event.extendedProps.hearing?.status || 'Scheduled';
                const accentColor = STATUS_COLORS[currentStatus];
                const lightBg = STATUS_BG_LIGHT[currentStatus];
                
                return (
                  <div style={{ 
                    padding: '4px 8px', 
                    fontSize: '11px', 
                    background: lightBg, 
                    color: '#1a1a2e',
                    borderRadius: '6px',
                    borderLeft: `3px solid ${accentColor}`,
                    overflow: 'hidden',
                    width: '100%',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                  }}>
                    <div style={{ fontWeight: 800, color: accentColor, display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <LuClock size={10}/> {arg.event.extendedProps.hearing?.time}
                    </div>
                    <div style={{ opacity: 0.8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600, marginTop: '2px' }}>
                      {arg.event.extendedProps.hearing?.case?.title}
                    </div>
                  </div>
                )
              }}
            />
          )}
        </div>

        {/* 🔍 सुनावणी तपशील मोडल शीट */}
        {showModal && selectedEvent && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
            <div className="modal" style={{ borderRadius: 'var(--radius-lg)', maxWidth: '460px', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
              <div className="modal-header" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="modal-title" style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>Hearing Session Ledger</div>
                <button className="btn-icon" onClick={() => setShowModal(false)}><LuX size={16}/></button>
              </div>

              <div className="modal-body" style={{ padding: '1.5rem' }}>
                {/* प्रिमियम हेडर बॉक्स */}
                <div style={{ 
                  position: 'relative',
                  background: 'linear-gradient(135deg, var(--primary-light) 0%, rgba(232,240,250,0.3) 100%)', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '1.25rem', 
                  marginBottom: '1.5rem', 
                  border: '1px solid rgba(26,79,138,0.08)',
                  overflow: 'hidden'
                }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: STATUS_COLORS[selectedEvent.status] || 'var(--primary)' }}></div>
                  <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 800, tracking: '0.05em' }}>
                    {selectedEvent.case?.caseNumber || 'NO CNR REGISTERED'}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px', lineHeight: '1.3' }}>
                    {selectedEvent.case?.title}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    { label: 'Hearing Date', val: formatDate(selectedEvent.hearingDate), icon: <LuCalendar size={13}/> },
                    { label: 'Session Time', val: selectedEvent.time, icon: <LuClock size={13}/> },
                    { label: 'Court Forum', val: selectedEvent.case?.court, icon: <LuBuilding size={13}/> },
                    { label: 'Room Number', val: selectedEvent.courtRoom || 'Chamber / Room TBD', icon: <LuBuilding size={13}/> },
                    { label: 'Proceeding Purpose', val: selectedEvent.purpose, icon: <LuGavel size={13}/> },
                    { label: 'Current Status', val: (
                      <span className="badge" style={{ 
                        background: STATUS_BG_LIGHT[selectedEvent.status], 
                        color: STATUS_COLORS[selectedEvent.status],
                        fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '6px'
                      }}>
                        {selectedEvent.status}
                      </span>
                    ), icon: <LuActivity size={13}/> },
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: idx === 5 ? 'none' : '1px solid var(--border)', fontSize: '13.5px', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                        <span style={{ color: 'var(--primary)', opacity: 0.7 }}>{item.icon}</span> {item.label}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {item.val || '—'}
                      </span>
                    </div>
                  ))}
                </div>

                {selectedEvent.outcome && (
                  <div className="badge badge-scheduled" style={{ marginTop: '1.5rem', width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '8px', alignItems: 'start', whiteSpace: 'normal', textAlign: 'left', background: 'var(--info-bg)', border: '1px solid rgba(29,111,164,0.1)' }}>
                    <LuInfo size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--info)' }} />
                    <div style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                      <strong style={{ color: 'var(--info)', display: 'block', marginBottom: '2px' }}>Court Order Summary:</strong> {selectedEvent.outcome}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                <button className="btn btn-primary" style={{ width: '100%', borderRadius: '8px', height: '38px', fontWeight: 600 }} onClick={() => setShowModal(false)}>
                  Acknowledge & Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
