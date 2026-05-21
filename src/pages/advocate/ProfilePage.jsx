import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { api, getInitials, getAvatarColor } from '../../utils/api'
import toast from 'react-hot-toast'
// ⚖️ FIXED: Swapped out non-existent LuEdit3 for verified Lucide core tokens
import { LuMail, LuPhone, LuMapPin, LuAward, LuUser, LuCalendar, LuKeyRound, LuShieldCheck, LuX, LuFileText } from 'react-icons/lu'

export default function ProfilePage() {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ 
    name: user?.name || '', 
    phone: user?.phone || '', 
    address: user?.address || '', 
    barCouncilNumber: user?.barCouncilNumber || '' 
  })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [changingPass, setChangingPass] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const setP = (k, v) => setPassForm(p => ({ ...p, [k]: v }))

  const validateProfile = () => {
    const phoneRegex = /^\d{10}$/;
    if (form.phone && !phoneRegex.test(form.phone)) {
      toast.error('कृपया १० अंकी वैध मोबाईल नंबर टाका!');
      return false;
    }
    return true;
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!validateProfile()) return
    setSaving(true)
    try {
      await api.put('/auth/profile', form)
      toast.success('Profile updated successfully!')
      setEditing(false)
      window.location.reload()
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Update failed') 
    } finally { 
      setSaving(false) 
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirmPassword) { 
      toast.error('Passwords do not match!')
      return 
    }
    if (passForm.newPassword.length < 6) { 
      toast.error('Min 6 characters required')
      return 
    }
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password updated securely!')
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setChangingPass(false)
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Verification failed') 
    }
  }

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-page)', minHeight: '100vh' }}>
      
      {/* Premium Glassmorphism Header */}
      <div className="topbar" style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--border)', background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="topbar-title" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>User Settings</div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '2px' }}>Monitor identities, council registry and security parameters.</span>
        </div>
        <div className="topbar-actions">
          {!editing && (
            <button className="btn btn-primary" onClick={() => setEditing(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', fontWeight: 600, boxShadow: '0 4px 12px rgba(26, 79, 138, 0.15)', transition: 'var(--transition)' }}>
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Main Content View Container */}
      <div className="page-content" style={{ padding: '2rem', maxWidth: '1250px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="card-grid card-grid-2" style={{ gap: '2rem' }}>
          
          {/* Profile Overview Details Panel */}
          <div className="card" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: '#fff', boxShadow: 'var(--shadow-md)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '5px', height: '100%', background: 'var(--primary)' }}></div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: '2rem', padding: '1.5rem', background: 'linear-gradient(135deg, var(--primary-light) 0%, rgba(232,240,250,0.4) 100%)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(26,79,138,0.08)' }}>
              <div className={`avatar ${getAvatarColor(user?.name)}`} style={{ width: 64, height: 64, fontSize: '22px', fontWeight: 800, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', background: 'var(--primary)', color: '#fff' }}>
                {getInitials(user?.name)}
              </div>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em' }}>{user?.name}</div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', alignItems: 'center' }}>
                  <span className="badge badge-filed" style={{ textTransform: 'uppercase', fontSize: '10px', padding: '3px 10px', fontWeight: 800, letterSpacing: '0.05em', borderRadius: '6px' }}>
                    {user?.role}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{user?.email}</span>
                </div>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>Full Account Name</label>
                  <input className="form-control" value={form.name} onChange={e => set('name', e.target.value)} required style={{ padding: '11px 14px', borderRadius: '10px' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>Mobile Contact (10 Digits)</label>
                  <input className="form-control" maxLength="10" value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} required style={{ padding: '11px 14px', borderRadius: '10px' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>Office Chamber / Residential Address</label>
                  <textarea className="form-control" value={form.address} onChange={e => set('address', e.target.value)} style={{ resize: 'none', minHeight: '80px', borderRadius: '10px', padding: '11px 14px' }} />
                </div>
                
                {user?.role === 'advocate' && (
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>Bar Council Registration Identifier</label>
                    <input className="form-control" placeholder="MAH/XXXX/XXXX" value={form.barCouncilNumber} onChange={e => set('barCouncilNumber', e.target.value.toUpperCase())} style={{ padding: '11px 14px', borderRadius: '10px' }} />
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: '10px' }}>
                  <button type="button" className="btn" onClick={() => setEditing(false)} style={{ flex: 1, height: '42px', borderRadius: '10px', fontWeight: 600 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, height: '42px', borderRadius: '10px', fontWeight: 600 }}>
                    {saving ? 'Saving Records...' : '💾 Save Profile'}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {[
                  { label: 'Email Identity', val: user?.email, icon: <LuMail size={14}/> },
                  { label: 'Contact Phone', val: user?.phone || '—', icon: <LuPhone size={14}/> },
                  { label: 'Chamber Location', val: user?.address || '—', icon: <LuMapPin size={14}/> },
                  ...(user?.role === 'advocate' ? [{ label: 'Bar Council Code', val: user?.barCouncilNumber || '—', icon: <LuAward size={14}/> }] : []),
                  { label: 'Platform Access', val: user?.role, icon: <LuUser size={14}/> },
                  { label: 'Registry Date', val: user?.createdAt ? new Date(user?.createdAt).toLocaleDateString('en-IN', {day: '2-digit', month: 'short', year: 'numeric'}) : '—', icon: <LuCalendar size={14}/> }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: idx === 5 ? 'none' : '1px solid var(--border)', fontSize: '14px', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 500 }}>
                      <span style={{ color: 'var(--primary)', background: 'var(--primary-light)', padding: '6px', borderRadius: '8px', display: 'flex' }}>{item.icon}</span> 
                      {item.label}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', textTransform: item.label === 'Platform Access' ? 'capitalize' : 'none' }}>{item.val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cryptographic Key Change Password Security Card */}
          <div className="card" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: '#fff', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', justifyContent: 'start' }}>
            <div className="card-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: 800 }}>
                <LuKeyRound size={18} color="var(--primary)"/> Cryptographic Keys
              </div>
              {!changingPass && <button className="btn btn-sm" onClick={() => setChangingPass(true)} style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px', fontWeight: 700, border: '1px solid var(--border-strong)' }}>Change Vault Keys</button>}
            </div>
            
            {!changingPass ? (
              <div style={{ padding: '4.5rem 0', textAlign: 'center' }}>
                <div className="badge badge-active" style={{ width: '56px', height: '56px', borderRadius: '50%', fontSize: '24px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--success-bg)', color: 'var(--success)', marginInline: 'auto' }}>
                  <LuShieldCheck size={26} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Master Security Engaged</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px', maxWidth: '260px', lineHeight: '1.5', marginInline: 'auto' }}>Your platform encryption token parameters are locked via isolated 12-pass salt routing hashes.</div>
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>Current Secret Key Passphrase *</label>
                  <input className="form-control" type="password" value={passForm.currentPassword} onChange={e => setP('currentPassword', e.target.value)} required placeholder="••••••••" style={{ padding: '11px 14px', borderRadius: '10px' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11.5px', fontWeight: 700 }}>New Cryptographic Phrase * (Min 6 Chars)</label>
                  <input className="form-control" type="password" value={passForm.newPassword} onChange={e => setP('newPassword', e.target.value)} required minLength={6} placeholder="••••••••" style={{ padding: '11px 14px', borderRadius: '10px' }} />
                </div>
                <div className="form-group" style={{ marginBottom: '6px' }}>
                  <label className="form-label">Verify New Phrase Assignment *</label>
                  <input className="form-control" type="password" value={passForm.confirmPassword} onChange={e => setP('confirmPassword', e.target.value)} required placeholder="••••••••" style={{ padding: '11px 14px', borderRadius: '10px' }} />
                  {passForm.confirmPassword && passForm.newPassword !== passForm.confirmPassword && (
                    <div style={{ color: 'var(--danger)', fontSize: '12px', fontWeight: 700, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <LuX size={14}/> Matrix mismatched. Check characters again.
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: '6px' }}>
                  <button type="button" className="btn" style={{ flex: 1, height: '42px', borderRadius: '10px', fontWeight: 600 }} onClick={() => { setChangingPass(false); setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' }) }}>Cancel Override</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, height: '42px', borderRadius: '10px', fontWeight: 600 }}>Execute Override</button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
