import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Terminal, Eye, EyeOff, Loader, UserPlus } from 'lucide-react'
import { register } from '../services/auth.service'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      // Backend: POST /auth/register — body: { email, password }
      // Response: { message: 'User registered' }
      // Note: role defaults to 'user' on the backend
      await register(email, password)
      toast.success('Account created. Please log in.')
      navigate('/login')
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/3 w-64 h-64 bg-cyan/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/3 w-48 h-48 bg-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 border border-cyan/40 mb-4 bg-cyan/5">
            <Terminal size={24} className="text-cyan" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-widest mb-1">
            CREATE <span className="text-cyan">ACCOUNT</span>
          </h1>
          <p className="text-muted text-xs tracking-widest">JOIN THE PLATFORM</p>
        </div>

        <div className="mb-6 text-xs text-muted/50 space-y-0.5 hidden sm:block">
          <p className="terminal-line">Registering new operative...</p>
          <p className="terminal-line">Default role: user</p>
        </div>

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
                placeholder="agent@ctf.local"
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
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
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

            <div>
              <label className="block text-xs text-muted tracking-widest mb-2">
                CONFIRM PASSWORD
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                autoComplete="new-password"
                required
                disabled={loading}
                className={`input-field ${
                  confirm && confirm !== password ? 'border-red' : ''
                }`}
              />
              {confirm && confirm !== password && (
                <p className="text-red text-xs mt-1">Passwords do not match.</p>
              )}
            </div>

            {error && (
              <div className="border border-red/40 bg-red/5 p-3 text-red text-xs">
                <span className="mr-2">!</span>{error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password || !confirm}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <><Loader size={14} className="animate-spin" /> Creating account...</>
              ) : (
                <><UserPlus size={14} /> Register</>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}
