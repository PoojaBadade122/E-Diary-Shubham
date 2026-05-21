import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import Layout from './components/common/Layout'

// Advocate Pages
import AdvocateDashboard from './pages/advocate/Dashboard'
import CasesPage from './pages/advocate/CasesPage'
import HearingsPage from './pages/advocate/HearingsPage'
import ClientsPage from './pages/advocate/ClientsPage'
import DocumentsPage from './pages/advocate/DocumentsPage'
import FeesPage from './pages/advocate/FeesPage'
import CaseDetailPage from './pages/advocate/CaseDetailPage'
import ProfilePage from './pages/advocate/ProfilePage'
import CalendarPage from './pages/advocate/CalendarPage'

// Client Pages
import ClientDashboard from './pages/client/Dashboard'
import ClientCasesPage from './pages/client/CasesPage'
import ClientDocumentsPage from './pages/client/DocumentsPage'
import ClientFeesPage from './pages/client/FeesPage'
import ClientTimelinePage from './pages/client/TimelinePage'
import ClientProfilePage from './pages/client/ProfilePage'
import ClientCalendarPage from './pages/client/CalendarPage'

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="page-loader">
      <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'var(--border)' }}></div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return (
    <Navigate to={user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard'} replace />
  )
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={
        user ? <Navigate to={user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard'} /> : <LoginPage />
      } />
      <Route path="/register" element={
        user ? <Navigate to={user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard'} /> : <RegisterPage />
      } />

      {/* Advocate Routes */}
      <Route path="/advocate" element={
        <PrivateRoute role="advocate"><Layout /></PrivateRoute>
      }>
        <Route path="dashboard" element={<AdvocateDashboard />} />
        <Route path="cases" element={<CasesPage />} />
        <Route path="cases/:id" element={<CaseDetailPage />} />
        <Route path="hearings" element={<HearingsPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="calendar" element={<CalendarPage />} />
      </Route>

      {/* Client Routes */}
      <Route path="/client" element={
        <PrivateRoute role="client"><Layout /></PrivateRoute>
      }>
        <Route path="dashboard" element={<ClientDashboard />} />
        <Route path="cases" element={<ClientCasesPage />} />
        <Route path="documents" element={<ClientDocumentsPage />} />
        <Route path="fees" element={<ClientFeesPage />} />
        <Route path="timeline" element={<ClientTimelinePage />} />
        <Route path="profile" element={<ClientProfilePage />} />
        <Route path="calendar" element={<ClientCalendarPage />} />
      </Route>

      {/* Default Redirect */}
      <Route path="/" element={
        user
          ? <Navigate to={user.role === 'advocate' ? '/advocate/dashboard' : '/client/dashboard'} />
          : <Navigate to="/login" />
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{ duration: 3500, style: { fontSize: '13px' } }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}