import { createContext, useContext, useState, useEffect } from 'react'
// आपण आधी बनवलेले 'api' कॉन्फिगरेशन इथे इंपोर्ट करत आहोत
import { api } from '../utils/api' 

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ecourt_token')
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data))
        .catch(() => { 
          localStorage.removeItem('ecourt_token'); 
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    // थेट लाईव्ह बॅकएंडला रिक्वेस्ट पाठवण्यासाठी 'api' चा वापर
    const res = await api.post('/auth/login', { email, password })
    const { user, token } = res.data
    localStorage.setItem('ecourt_token', token)
    setUser(user)
    return user
  }

  const register = async (data) => {
    // थेट लाईव्ह बॅकएंडला रिक्वेस्ट पाठवण्यासाठी 'api' चा वापर
    const res = await api.post('/auth/register', data)
    const { user, token } = res.data
    localStorage.setItem('ecourt_token', token)
    setUser(user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('ecourt_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
