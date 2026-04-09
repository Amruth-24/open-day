import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Flag, Trophy, Bell, LogOut, Shield, Menu, X, Terminal } from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import useNotificationStore from '../store/useNotificationStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const notifications = useNotificationStore((s) => s.notifications)
  const unreadCount = notifications.filter((n) => !n.read).length
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Session terminated.')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  const navLinks = [
    { to: '/challenges', icon: Flag, label: 'Challenges' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/challenges" className="flex items-center gap-2 group">
          <Terminal size={18} className="text-accent group-hover:animate-pulse" />
          <span className="text-accent font-bold tracking-widest text-sm glow-text">
            CTF<span className="text-white">::</span>PLATFORM
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 px-4 py-2 text-sm transition-all duration-200 border-b-2 ${
                isActive(to)
                  ? 'text-accent border-accent'
                  : 'text-muted border-transparent hover:text-white hover:border-white/20'
              }`}
            >
              <Icon size={14} />
              {label}
            </Link>
          ))}

          {/* Notifications */}
          <Link
            to="/notifications"
            className={`relative flex items-center gap-2 px-4 py-2 text-sm transition-all duration-200 border-b-2 ${
              isActive('/notifications')
                ? 'text-accent border-accent'
                : 'text-muted border-transparent hover:text-white hover:border-white/20'
            }`}
          >
            <Bell size={14} />
            Alerts
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-accent text-bg text-xs flex items-center justify-center font-bold px-1 rounded-none">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>

          {/* Admin panel */}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className={`flex items-center gap-2 px-4 py-2 text-sm transition-all duration-200 border-b-2 ${
                isActive('/admin')
                  ? 'text-yellow border-yellow'
                  : 'text-yellow/50 border-transparent hover:text-yellow hover:border-yellow/30'
              }`}
            >
              <Shield size={14} />
              Admin
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-4">
          {user && (
            <div className="text-xs text-muted border border-border px-3 py-1.5">
              <span className="text-accent">{'>'}</span>{' '}
              <span className="text-white/70">{user.role === 'admin' ? '[ADMIN]' : '[user]'}</span>{' '}
              <span className="text-accent/70">id:{user.id}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted hover:text-red transition-colors duration-200 group"
          >
            <LogOut size={14} className="group-hover:translate-x-0.5 transition-transform" />
            Logout
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-muted hover:text-accent"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-6 py-3 text-sm border-b border-border ${
                isActive(to) ? 'text-accent' : 'text-muted hover:text-white'
              }`}
            >
              <Icon size={14} />
              {label}
            </Link>
          ))}
          <Link
            to="/notifications"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-6 py-3 text-sm border-b border-border ${
              isActive('/notifications') ? 'text-accent' : 'text-muted hover:text-white'
            }`}
          >
            <Bell size={14} />
            Alerts
            {unreadCount > 0 && (
              <span className="ml-auto bg-accent text-bg text-xs px-1.5 py-0.5 font-bold">
                {unreadCount}
              </span>
            )}
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-6 py-3 text-sm border-b border-border text-yellow/70 hover:text-yellow"
            >
              <Shield size={14} />
              Admin
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-6 py-3 text-sm text-muted hover:text-red w-full"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      )}
    </nav>
  )
}
