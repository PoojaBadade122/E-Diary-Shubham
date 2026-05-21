import { useState, useEffect } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import { api, formatDate } from '../../utils/api'

export default function ClientCalendarPage() {
  const [hearings, setHearings] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const STATUS_COLORS = {
    Scheduled: '#1a4f8a',
    Completed: '#1a7f4e',
    Adjourned: '#b45309',
    Cancelled: '#9aa0ad',
  }

  useEffect(() => {
    api
      .get('/hearings')
      .then(r => setHearings(r.data))
      .finally(() => setLoading(false))
  }, [])

  const events = hearings.map(h => ({
    id: h._id,
    title: (h.case?.caseNumber || '') + ' · ' + (h.time || ''),
    date: h.hearingDate ? h.hearingDate.split('T')[0] : '',
    backgroundColor: STATUS_COLORS[h.status] || '#1a4f8a',
    borderColor: STATUS_COLORS[h.status] || '#1a4f8a',
    extendedProps: { hearing: h },
  }))

  return (
    <div className="page-wrapper">
      <div className="topbar">
        <div className="topbar-title">My Hearing Calendar</div>
      </div>

      <div className="page-content">
        <div className="card">
          {loading ? (
            <div className="page-loader">
              <div
                className="spinner"
                style={{
                  borderTopColor: 'var(--primary)',
                  borderColor: 'var(--border)',
                }}
              />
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
              eventTextColor="#fff"
              eventClick={info => {
                setSelectedEvent(info.event.extendedProps.hearing)
                setShowModal(true)
              }}
              eventContent={arg => (
                <div
                  style={{
                    padding: '2px 4px',
                    fontSize: 11,
                  }}
                >
                  <div style={{ fontWeight: 600 }}>
                    {arg.event.extendedProps.hearing?.time}
                  </div>

                  <div
                    style={{
                      opacity: 0.9,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {arg.event.extendedProps.hearing?.case?.title}
                  </div>
                </div>
              )}
            />
          )}
        </div>

        {showModal && selectedEvent && (
          <div
            className="modal-overlay"
            onClick={e =>
              e.target === e.currentTarget && setShowModal(false)
            }
          >
            <div className="modal">
              <div className="modal-header">
                <div className="modal-title">Hearing Details</div>

                <button
                  className="btn-icon"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className="modal-body">
                <div
                  style={{
                    background: 'var(--primary-light)',
                    borderRadius: 10,
                    padding: '1rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--primary)',
                      fontWeight: 600,
                    }}
                  >
                    {selectedEvent.case?.caseNumber}
                  </div>

                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    {selectedEvent.case?.title}
                  </div>
                </div>

                {[
                  ['📅 Date', formatDate(selectedEvent.hearingDate)],
                  ['⏰ Time', selectedEvent.time],
                  ['🏛 Court', selectedEvent.case?.court],
                  ['🚪 Room', selectedEvent.courtRoom || 'TBD'],
                  ['📋 Purpose', selectedEvent.purpose],
                  ['✅ Status', selectedEvent.status],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '7px 0',
                      borderBottom: '1px solid var(--border)',
                      fontSize: 13,
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {label}
                    </span>

                    <span style={{ fontWeight: 500 }}>
                      {val || '—'}
                    </span>
                  </div>
                ))}

                {selectedEvent.outcome && (
                  <div
                    style={{
                      marginTop: '1rem',
                      padding: '0.75rem',
                      background: 'var(--info-bg)',
                      borderRadius: 8,
                      fontSize: 13,
                    }}
                  >
                    <strong>Outcome:</strong> {selectedEvent.outcome}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-primary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}