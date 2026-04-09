import { create } from 'zustand'

// Decode JWT payload (base64) without a library
const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
    // Payload shape from backend: { id: number, role: 'user'|'admin', iat: number }
  } catch {
    return null
  }
}

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('ctf_token') || null,
  user: (() => {
    const t = localStorage.getItem('ctf_token')
    return t ? decodeToken(t) : null
  })(),

  isAuthenticated: () => !!get().token,
  isAdmin: () => get().user?.role === 'admin',

  // Called after successful login
  setToken: (token) => {
    const user = decodeToken(token)
    localStorage.setItem('ctf_token', token)
    set({ token, user })
  },

  logout: () => {
    localStorage.removeItem('ctf_token')
    set({ token: null, user: null })
  },
}))

export default useAuthStore
