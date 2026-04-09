import api from './api'

// POST /auth/login
// Body: { email, password }
// Response: { token }
export const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data // { token }
}

// POST /auth/register
// Body: { email, password }
// Response: { message }
export const register = async (email, password) => {
  const res = await api.post('/auth/register', { email, password })
  return res.data // { message: 'User registered' }
}

// GET /auth/users  (admin only)
export const getUsers = async () => {
  const res = await api.get('/auth/users')
  return res.data
}

// DELETE /auth/users/:id  (admin only)
export const deleteUser = async (id) => {
  const res = await api.delete(`/auth/users/${id}`)
  return res.data
}
