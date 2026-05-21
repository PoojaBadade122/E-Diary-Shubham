import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../utils/api'
import toast from 'react-hot-toast'
import justiceBg from '../../assets/lady-justice-statue-stockcake.webp'
import scalesImg from '../../assets/b.png'
import { LuX, LuMail, LuKeyRound } from 'react-icons/lu'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  // 🌟 पासवर्ड रिकव्हरी स्टेट्स (Forgot Password Modal States)
  const [showRecoveryModal, setShowRecoveryModal] = useState(false)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [recoveryLoading, setRecoveryLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form.email.trim().toLowerCase(), form.password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  // 🌟 ईमेलवर रिसेट लिंक पाठवण्याचे फ्रंटएंड लॉजिक
  const handleRecoverySubmit = async (e) => {
    e.preventDefault()
    if (!recoveryEmail.trim()) return toast.error('कृपया तुमचा नोंदणीकृत ईमेल प्रविष्ट करा!')
    
    setRecoveryLoading(true)
    try {
      // हे तुमच्या एक्सप्रेस बॅकएंडच्या नव्या राऊटला कॉल करेल
      await api.post('/auth/forgot-password', { email: recoveryEmail.trim().toLowerCase() })
      toast.success('🔑 पासवर्ड रिसेट लिंक यशस्वीरित्या तयार झाली आहे! कन्सोल तपासा.')
      setShowRecoveryModal(false)
      setRecoveryEmail('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email registry not found')
    } finally {
      setRecoveryLoading(false)
    }
  }

  return (
    <div className="auth-page" style={{ backgroundImage: `url(${justiceBg})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '2rem 1rem' }}>
      
      <div className="auth-bg-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0, 0, 0, 0.42)', zIndex: 1 }} />
      
      <div className="auth-card" style={{ maxWidth: 420, width: '100%', background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(20px) saturate(140%)', WebkitBackdropFilter: 'blur(20px) saturate(140%)', border: '1px solid rgba(255, 255, 255, 0.18)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)', zIndex: 2, color: '#fff', position: 'relative' }}>
        
        {/* १००% रॉयल सोनेरी ब्रँडिंग लोगो */}
        <div className="auth-logo" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontSize: '34px', fontWeight: 800, letterSpacing: '-0.03em', fontFamily: "'Playfair Display', 'Georgia', serif", color: '#c9a84c' }}>
            <img 
              src={scalesImg} 
              alt="scales of justice" 
              className="auth-brand-icon" 
              style={{ width: '42px', height: '42px', objectFit: 'contain', filter: 'drop-shadow(0 2px 10px rgba(201,168,76,0.5))' }} 
            />
            E-Court
          </div>
          <div className="sub" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '8px', fontWeight: 700 }}>Legal Case Management System</div>
        </div>

        <h2 className="auth-title" style={{ textAlign: 'center', fontSize: '17px', fontWeight: 700, color: '#fff', marginBottom: '1.5rem', opacity: 0.9 }}>Sign in to your account</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-group">
            <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Email address *</label>
            <input 
              className="form-control" 
              type="email" 
              placeholder="you@email.com"
              value={form.email} 
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))} 
              required 
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
            />
          </div>
          
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
              <label className="form-label" style={{ margin: 0, fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Password *</label>
              
              {/* 🔑 Forgot Password लिंक */}
              <button 
                type="button" 
                onClick={() => setShowRecoveryModal(true)} 
                style={{ background: 'none', border: 'none', color: '#c9a84c', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                Forgot Password?
              </button>
            </div>
            <input 
              className="form-control" 
              type="password" 
              placeholder="••••••••"
              value={form.password} 
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))} 
              required 
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '14px', border: 'none', transition: 'all 0.2s ease', background: 'linear-gradient(135deg, var(--primary) 0%, #245fa3 100%)', boxShadow: '0 4px 15px rgba(26, 79, 138, 0.25)', cursor: 'pointer' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }}></span>
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '13.5px', color: 'rgba(255,255,255,0.7)', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '15px' }}>
          Don't have an account? <Link to="/register" style={{ color: '#c9a84c', fontWeight: 700, textDecoration: 'none', marginLeft: '4px' }}>Register</Link>
        </div>
      </div>

      {/* 📥 'Forgot Password' मोडल पॉप-अप विझार्ड */}
      {showRecoveryModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowRecoveryModal(false)} style={{ zIndex: 100, position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal" style={{ maxWidth: '400px', width: '100%', background: '#fff', padding: '1.75rem', borderRadius: '20px', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '1.25rem' }}>
              <div className="modal-title" style={{ fontWeight: 800, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <LuKeyRound size={18}/> Access Override
              </div>
              <button type="button" className="btn-icon" onClick={() => setShowRecoveryModal(false)} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}><LuX size={16}/></button>
            </div>
            
            <form onSubmit={handleRecoverySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
                तुमचा नोंदणीकृत ईमेल पत्ता खाली प्रविष्ट करा. सिस्टीम सर्व्हर तुमच्या खात्याची खात्री करून पासवर्ड बदलण्याची **सुरक्षित लिंक (Reset Token)** तयार करेल.
              </p>
              
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)' }}>Registered Email *</label>
                <div style={{ position: 'relative', marginTop: '5px' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}><LuMail size={14}/></span>
                  <input 
                    className="form-control" 
                    type="email" 
                    placeholder="name@email.com" 
                    value={recoveryEmail} 
                    onChange={e => setRecoveryEmail(e.target.value)} 
                    required 
                    style={{ paddingLeft: '36px', width: '100%', background: 'var(--bg-page)', border: '1px solid var(--border-strong)', borderRadius: '10px', height: '40px', fontSize: '13.5px', color: '#1a1a2e' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn" style={{ flex: 1, height: '40px', borderRadius: '10px', fontWeight: 600, border: '1px solid var(--border)', background: '#fff' }} onClick={() => setShowRecoveryModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={recoveryLoading} style={{ flex: 1, height: '40px', borderRadius: '10px', fontWeight: 600, background: 'var(--primary)', color: '#fff', border: 'none' }}>
                  {recoveryLoading ? 'Transmitting...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
