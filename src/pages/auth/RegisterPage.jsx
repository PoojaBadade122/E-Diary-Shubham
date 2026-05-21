import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import justiceBg from '../../assets/lady-justice-statue-stockcake.webp'
import scalesImg from '../../assets/b.png'

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'advocate',
    phone: '', address: '', barCouncilNumber: '', idProofType: 'Aadhaar',
    idProofNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))

  const validateForm = () => {
    const nameRegex = /^[a-zA-Z\s]{3,50}$/;
    if (!nameRegex.test(form.name.trim())) {
      toast.error('त्रुटी: नावात फक्त अक्षरे असावीत (किमान ३ अक्षरे)!');
      return false;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(form.phone)) {
      toast.error('कृपया १० अंकी वैध मोबाईल नंबर प्रविष्ट करा!');
      return false;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) {
      toast.error('कृपया वैध ईमेल पत्ता टाका!');
      return false;
    }

    if (form.role === 'client') {
      if (!form.idProofNumber.trim()) {
        toast.error('कृपया ओळखपत्राचा नंबर प्रविष्ट करा!');
        return false;
      }
      if (form.idProofType === 'Aadhaar') {
        const aadhaarRegex = /^\d{12}$/;
        if (!aadhaarRegex.test(form.idProofNumber)) {
          toast.error('त्रुटी: आधार क्रमांक अचूक १२ अंकी असावा!');
          return false;
        }
      }
      if (form.idProofType === 'PAN Card') {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(form.idProofNumber.toUpperCase())) {
          toast.error('त्रुटी: पॅन नंबर चुकीचा आहे! फॉरमॅट: ABCDE1234F');
          return false;
        }
      }
    }

    if (form.role === 'advocate' && !form.barCouncilNumber.trim()) {
      toast.error('वकिलांसाठी बार कौन्सिल नोंदणी क्रमांक आवश्यक आहे!');
      return false;
    }

    return true;
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      idProofNumber: form.role === 'client' ? form.idProofNumber.trim().toUpperCase() : undefined,
      barCouncilNumber: form.role === 'advocate' ? form.barCouncilNumber.trim().toUpperCase() : undefined
    }

    try {
      const user = await register(payload)
      toast.success('Account created successfully!')
      navigate(user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page" style={{ backgroundImage: `url(${justiceBg})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '2rem 1rem' }}>
      
      {/* Background Dark Overlay for Image Pop */}
      <div className="auth-bg-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0, 0, 0, 0.42)', zIndex: 1 }} />
      
      {/* Crystal Clear Luxury Glass Card */}
      <div className="auth-card" style={{ maxWidth: 460, width: '100%', background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(20px) saturate(140%)', WebkitBackdropFilter: 'blur(20px) saturate(140%)', border: '1px solid rgba(255, 255, 255, 0.18)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)', zIndex: 2, color: '#fff', position: 'relative' }}>
        
        {/* ✨ १००% रॉयल सोनेरी ब्रँडिंग लोगो विभाग */}
        <div className="auth-logo" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontSize: '34px', fontWeight: 800, letterSpacing: '-0.03em', fontFamily: "'Playfair Display', 'Georgia', serif", color: '#c9a84c' }}>
            <img 
              src={scalesImg} 
              alt="scales of justice" 
              className="auth-brand-icon" 
              style={{ 
                width: '42px', 
                height: '42px', 
                objectFit: 'contain', 
                filter: 'drop-shadow(0 2px 10px rgba(201,168,76,0.5))' 
              }} 
            />
            E-Court
          </div>
          <div className="sub" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '8px', fontWeight: 700 }}>Legal Case Management System</div>
        </div>

        <h2 className="auth-title" style={{ textAlign: 'center', fontSize: '17px', fontWeight: 700, color: '#fff', marginBottom: '1.5rem', opacity: 0.95 }}>Create your account</h2>

        <div className="role-toggle" style={{ display: 'flex', background: 'rgba(0, 0, 0, 0.4)', borderRadius: '12px', padding: '4px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.08)' }}>
          {['advocate', 'client'].map(r => (
            <button key={r} type="button"
              className={`role-btn${form.role === r ? ' active' : ''}`}
              onClick={() => {
                set('role', r);
                set('idProofNumber', '');
                set('barCouncilNumber', '');
              }}
              style={{
                flex: 1, padding: '10px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'all 0.2s ease',
                background: form.role === r ? 'var(--primary)' : 'transparent',
                color: form.role === r ? '#fff' : 'rgba(255,255,255,0.65)',
                boxShadow: form.role === r ? '0 4px 12px rgba(26, 79, 138, 0.4)' : 'none'
              }}
            >
              {r === 'advocate' ? '⚖ Advocate' : '👤 Client'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Full Name *</label>
              <input className="form-control" placeholder="Your full name"
                value={form.name} 
                onChange={e => set('name', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} 
                required 
                style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Phone *</label>
              <input className="form-control" type="tel" maxLength="10" placeholder="10 Digit Mobile No"
                value={form.phone} 
                onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} 
                required 
                style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Address / Chamber Location</label>
            <textarea className="form-control" placeholder="Your complete address parameters..."
              value={form.address} onChange={e => set('address', e.target.value)} 
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px', resize: 'none', minHeight: '55px' }} 
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Email address *</label>
            <input className="form-control" type="email" placeholder="you@email.com"
              value={form.email} onChange={e => set('email', e.target.value)} required 
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Password *</label>
            <input className="form-control" type="password" placeholder="Min 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} 
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
            />
          </div>

          {form.role === 'advocate' && (
            <div className="form-group">
              <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Bar Council Number *</label>
              <input className="form-control" placeholder="e.g. MAH/1234/2026"
                value={form.barCouncilNumber} 
                onChange={e => set('barCouncilNumber', e.target.value.toUpperCase())} 
                required 
                style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
              />
            </div>
          )}

          {form.role === 'client' && (
            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>ID Proof Type</label>
                <select className="form-control" value={form.idProofType} 
                  onChange={e => { set('idProofType', e.target.value); set('idProofNumber', ''); }}
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px', height: '40px' }}
                >
                  {['Aadhaar', 'PAN Card', 'Passport', 'Voter ID'].map(t => <option key={t} value={t} style={{background: '#1a1a2e', color: '#fff'}}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.03em' }}>Document Serial No *</label>
                <input 
                  className="form-control" 
                  maxLength={form.idProofType === 'Aadhaar' ? '12' : form.idProofType === 'PAN Card' ? '10' : '30'}
                  placeholder={form.idProofType === 'Aadhaar' ? '12-digit number' : form.idProofType === 'PAN Card' ? 'ABCDE1234F' : 'Enter Serial ID'}
                  value={form.idProofNumber}
                  onChange={e => set('idProofNumber', form.idProofType === 'Aadhaar' ? e.target.value.replace(/\D/g, '') : e.target.value)}
                  required
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
                />
              </div>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '14px', border: 'none', transition: 'all 0.2s ease', background: 'linear-gradient(135deg, var(--primary) 0%, #245fa3 100%)', boxShadow: '0 4px 15px rgba(26, 79, 138, 0.25)', cursor: 'pointer' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }}></span>
                Processing Profile...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '13.5px', color: 'rgba(255,255,255,0.7)', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '15px' }}>
          Already have an account? <Link to="/login" style={{ color: '#c9a84c', fontWeight: 700, textDecoration: 'none', marginLeft: '4px' }}>Sign in</Link>
        </div>
      </div>
    </div>
  )
}
