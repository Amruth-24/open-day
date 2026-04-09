import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useAuthStore from './store/useAuthStore'

import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ChallengesPage from './pages/ChallengesPage'
import LeaderboardPage from './pages/LeaderboardPage'
import NotificationsPage from './pages/NotificationsPage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'

// Redirect to /login if not authenticated
const ProtectedRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/login" replace />
}

// Redirect to /challenges if already authenticated
const PublicRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token)
  return token ? <Navigate to="/challenges" replace /> : children
}

// Admin-only gate
const AdminRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/challenges" replace />
  return children
}

export default function App() {
  const token = useAuthStore((s) => s.token)

  return (
    <BrowserRouter>
      <div className="scanlines min-h-screen bg-bg bg-grid font-mono">
        {token && <Navbar />}
        <main className={token ? 'pt-16' : ''}>
          <Routes>
            <Route path="/" element={<Navigate to={token ? '/challenges' : '/login'} replace />} />

            <Route path="/login" element={
              <PublicRoute><LoginPage /></PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute><RegisterPage /></PublicRoute>
            } />

            <Route path="/challenges" element={
              <ProtectedRoute><ChallengesPage /></ProtectedRoute>
            } />
            <Route path="/leaderboard" element={
              <ProtectedRoute><LeaderboardPage /></ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute><NotificationsPage /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <AdminRoute><AdminPage /></AdminRoute>
            } />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#161616',
              color: '#e0e0e0',
              border: '1px solid #1f1f1f',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '13px',
              borderRadius: '0',
            },
            success: {
              iconTheme: { primary: '#00ff88', secondary: '#0a0a0a' },
              style: { borderColor: '#00ff8844' },
            },
            error: {
              iconTheme: { primary: '#ff3366', secondary: '#0a0a0a' },
              style: { borderColor: '#ff336644' },
            },
          }}
        />
      </div>
    </BrowserRouter>
  )
}
