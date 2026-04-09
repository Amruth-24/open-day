import { create } from 'zustand'

const STORAGE_KEY = 'ctf_notifications'

const loadFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

const useNotificationStore = create((set, get) => ({
  notifications: loadFromStorage(),

  addNotification: (message, type = 'info') => {
    const notif = {
      id: Date.now(),
      message,
      type, // 'success' | 'error' | 'info' | 'warning'
      timestamp: new Date().toISOString(),
      read: false,
    }
    const updated = [notif, ...get().notifications].slice(0, 50) // keep last 50
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    set({ notifications: updated })
  },

  markRead: (id) => {
    const updated = get().notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    )
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    set({ notifications: updated })
  },

  markAllRead: () => {
    const updated = get().notifications.map((n) => ({ ...n, read: true }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    set({ notifications: updated })
  },

  clearAll: () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]))
    set({ notifications: [] })
  },

  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}))

export default useNotificationStore
