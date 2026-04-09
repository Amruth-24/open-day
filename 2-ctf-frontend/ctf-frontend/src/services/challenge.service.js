import api from './api'
import useAuthStore from '../store/useAuthStore'

// GET /challenges
// Requires: Authorization: Bearer <token>
// Response: array of Challenge objects
// Challenge fields: id, title, description, type ('static'|'docker'),
//   flag (admin only), points_initial, points_min, decay,
//   docker_image, docker_port_internal, file_path, start_time, end_time, created_at
export const getChallenges = async () => {
  const res = await api.get('/challenges')
  const challenges = res.data
  
  // Filter out flag field for non-admin users
  const user = useAuthStore.getState().user
  if (!user || user.role !== 'admin') {
    return challenges.map(c => {
      const { flag, ...rest } = c
      return rest
    })
  }
  
  return challenges
}

// POST /challenges  (admin only)
// Body: { title, description, type, flag, points_initial, points_min, decay,
//         docker_image, docker_port_internal, start_time, end_time }
export const createChallenge = async (data) => {
  const res = await api.post('/challenges', data)
  return res.data
}

// POST /challenges/upload  (admin only, multipart form)
// Body: FormData with fields: file (file), challengeId (string)
export const uploadChallengeFile = async (challengeId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('challengeId', challengeId)
  const res = await api.post('/challenges/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

// GET /challenges/:id/download
// Requires: Authorization: Bearer <token>
// Downloads the challenge file
export const downloadChallengeFile = async (challengeId) => {
  try {
    const res = await api.get(`/challenges/${challengeId}/download`, {
      responseType: 'blob'
    })
    
    // Create a blob URL and download
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    
    // Extract filename from Content-Disposition header
    let filename = 'download'
    const contentDisposition = res.headers['content-disposition']
    
    if (contentDisposition) {
      // Try different patterns
      let match = contentDisposition.match(/filename="([^"]+)"/)
      if (!match) {
        match = contentDisposition.match(/filename=([^;\s]+)/)
      }
      
      if (match && match[1]) {
        filename = match[1]
      }
    }
    
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    link.parentNode.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    throw error
  }
}

// DELETE /challenges/:id  (admin only)
export const deleteChallenge = async (id) => {
  const res = await api.delete(`/challenges/${id}`)
  return res.data
}
