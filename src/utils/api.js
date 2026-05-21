import axios from 'axios'

// 1. तुमच्या Render डॅशबोर्डवरून मिळालेली लाईव्ह बॅकएंड लिंक इथे पेस्ट करा
// (टीप: लिंकच्या शेवटी '/' किंवा '/api' लिहू नका, फक्त मूळ लिंक टाका)
const RENDER_BACKEND_URL = 'https://e-court-api.onrender.com';

export const api = axios.create({ 
  // हा कोड सिस्टीम लाईव्ह आहे की लोकल, ते आपोआप तपासून अचूक URL सेट करेल
  baseURL: import.meta.env.PROD 
    ? `${RENDER_BACKEND_URL}/api` 
    : '/api' 
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ecourt_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ecourt_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '—'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

export const getStatusBadge = (status) => {
  const map = {
    Active: 'badge-active', Hearing: 'badge-hearing', Filed: 'badge-filed',
    Closed: 'badge-closed', Dismissed: 'badge-dismissed',
    Pending: 'badge-pending', Paid: 'badge-paid', Overdue: 'badge-overdue',
    Scheduled: 'badge-filed', Completed: 'badge-active', Adjourned: 'badge-hearing',
  }
  return map[status] || 'badge-filed'
}

export const avatarColors = ['avatar-blue', 'avatar-green', 'avatar-amber', 'avatar-coral']
export const getAvatarColor = (name = '') => avatarColors[name.charCodeAt(0) % 4]
