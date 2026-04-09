import React from 'react'
import { Bell, CheckCheck, Trash2, CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react'
import useNotificationStore from '../store/useNotificationStore'
import { timeAgo } from '../utils/helpers'

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle,
    color: 'text-accent',
    border: 'border-accent/20',
    bg: 'bg-accent/5',
    dot: 'bg-accent',
  },
  error: {
    icon: XCircle,
    color: 'text-red',
    border: 'border-red/20',
    bg: 'bg-red/5',
    dot: 'bg-red',
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-yellow',
    border: 'border-yellow/20',
    bg: 'bg-yellow/5',
    dot: 'bg-yellow',
  },
  info: {
    icon: Info,
    color: 'text-cyan',
    border: 'border-cyan/20',
    bg: 'bg-cyan/5',
    dot: 'bg-cyan',
  },
}

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, clearAll } = useNotificationStore()
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Bell size={22} className="text-cyan" />
            Alerts
            {unreadCount > 0 && (
              <span className="text-sm font-normal bg-accent text-bg px-2 py-0.5">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="text-muted text-xs mt-1">
            Platform events and flag submission results
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="btn-ghost flex items-center gap-2 text-xs"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
            <button
              onClick={clearAll}
              className="flex items-center gap-2 text-xs text-muted hover:text-red transition-colors"
            >
              <Trash2 size={14} />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Empty state */}
      {notifications.length === 0 && (
        <div className="text-center py-20">
          <Bell size={48} className="text-muted/20 mx-auto mb-4" />
          <p className="text-muted text-sm">No alerts yet.</p>
          <p className="text-muted/50 text-xs mt-1">
            Alerts appear when you submit flags or trigger events.
          </p>
        </div>
      )}

      {/* Notification list */}
      <div className="space-y-2">
        {notifications.map((notif, i) => {
          const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info
          const Icon = cfg.icon

          return (
            <div
              key={notif.id}
              onClick={() => !notif.read && markRead(notif.id)}
              className={`relative flex items-start gap-4 p-4 border cursor-pointer
                transition-all duration-200
                ${notif.read
                  ? 'border-border bg-surface/40 opacity-60 hover:opacity-80'
                  : `${cfg.border} ${cfg.bg} hover:opacity-90`
                }`}
            >
              {/* Unread dot */}
              {!notif.read && (
                <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${cfg.dot} animate-pulse`} />
              )}

              {/* Icon */}
              <Icon size={16} className={`${cfg.color} flex-shrink-0 mt-0.5`} />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${notif.read ? 'text-muted' : 'text-white'}`}>
                  {notif.message}
                </p>
                <p className="text-xs text-muted mt-1">
                  {timeAgo(notif.timestamp)}
                  {!notif.read && (
                    <span className={`ml-2 ${cfg.color} text-xs`}>• Click to mark read</span>
                  )}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
