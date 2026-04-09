import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Terminal, Eye, EyeOff, Loader, ChevronRight } from 'lucide-react'
import { login } from '../services/auth.service'
import useAuthStore from '../store/useAuthStore'
import useNotificationStore from '../store/useNotificationStore'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const setToken = useAuthStore((s) => s.setToken)
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError('')

    try {
      const data = await login(email, password)
      // Backend returns { token }
      setToken(data.token)
      addNotification('Login successful. Welcome back.', 'success')
      toast.success('Access granted.')
      navigate('/challenges')
    } catch (err) {
      const msg = err.response?.data?.message || 'Authentication failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan/3 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* Logo header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 border border-accent/40 mb-4 bg-accent/5">
            <Terminal size={24} className="text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-widest mb-1">
            CTF<span className="text-accent">::</span>PLATFORM
          </h1>
          <p className="text-muted text-xs tracking-widest">AUTHENTICATE TO CONTINUE</p>
        </div>

        {/* Terminal-style decorative lines */}
        <div className="mb-6 text-xs text-muted/50 space-y-0.5 hidden sm:block">
          <p className="terminal-line">Initializing secure connection...</p>
          <p className="terminal-line">Waiting for credentials...</p>
        </div>

        {/* Form */}
        <div className="bg-card border border-border p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-muted tracking-widest mb-2">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@ctf.local"
                autoComplete="email"
                required
                disabled={loading}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs text-muted tracking-widest mb-2">
                PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="border border-red/40 bg-red/5 p-3 text-red text-xs">
                <span className="text-red mr-2">!</span>{error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <><Loader size={14} className="animate-spin" /> Authenticating...</>
              ) : (
                <><ChevronRight size={14} /> Access Platform</>
              )}
            </button>
          </form>
        </div>

        {/* Register link */}
        <p className="text-center text-xs text-muted mt-6">
          No account?{' '}
          <Link to="/register" className="text-accent hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
