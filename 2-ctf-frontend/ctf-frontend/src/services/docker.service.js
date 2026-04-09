import api from './api'

// POST /docker/start
// Requires: Authorization: Bearer <token>
// Body: { challengeId: number }
// Response: { port: number }  (the dynamically assigned host port)
export const startInstance = async (challengeId) => {
  const res = await api.post('/docker/start', { challengeId })
  return res.data // { port }
}

// POST /docker/stop
// Requires: Authorization: Bearer <token>
// Body: { challengeId: number }
// Response: { message: 'Stopped' } or { message: 'No active instance' }
export const stopInstance = async (challengeId) => {
  const res = await api.post('/docker/stop', { challengeId })
  return res.data
}
