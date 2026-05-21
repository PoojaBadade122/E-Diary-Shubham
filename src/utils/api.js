import axios from 'axios'

// ⚠️ बदललेला भाग: इथे तुमची खरी Vercel लाईव्ह बॅकएंड लिंक टाकली आहे
const RENDER_BACKEND_URL = 'https://server-wheat-zeta-44.vercel.app';

export const api = axios.create({ 
  baseURL: `${RENDER_BACKEND_URL}/api` 
})

// सुधारित इंटरसेप्टर - जो प्रत्येक रिक्वेस्टसोबत टोकन १००% सक्तीने पाठवेल
api.interceptors.request.use(
  (cfg) => {
    const token = localStorage.getItem('ecourt_token')
    if (token) {
      cfg.headers['Authorization'] = `Bearer ${token}`;
    }
    return cfg;
  },
  (err) => {
    return Promise.reject(err);
  }
)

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

export const getInitials = (name = '') => {
  if (!name) return '';
  return name.split(' ').map(w => w).join('').toUpperCase().slice(0, 2);
}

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

export const getAvatarColor = (name = '') => {
  if (!name) return avatarColors;
  return avatarColors[name.charCodeAt(0) % 4];
}
