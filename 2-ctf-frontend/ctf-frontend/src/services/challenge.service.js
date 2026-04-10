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

// PUT /challenges/:id  (admin only)
// Body: same fields as createChallenge (all optional)
export const updateChallenge = async (id, data) => {
  const res = await api.put(`/challenges/${id}`, data)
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

// GET /challenges/:id/download  — returns preview metadata (does NOT trigger download)
// Returns: { type: 'image'|'text'|'other', data: string|null, name: string, size: number, mimeType: string }
export const fetchFilePreview = async (challengeId) => {
  const res = await api.get(`/challenges/${challengeId}/download`, { responseType: 'blob' })
  const blob = res.data

  // Extract filename from Content-Disposition header
  let name = 'attachment'
  const cd = res.headers['content-disposition']
  if (cd) {
    const m = cd.match(/filename="([^"]+)"/) || cd.match(/filename=([^;\s]+)/)
    if (m?.[1]) name = m[1]
  }

  const size = blob.size
  const mimeType = blob.type || ''

  if (mimeType.startsWith('image/')) {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (ev) => resolve({ type: 'image', data: ev.target.result, name, size, mimeType })
      reader.readAsDataURL(blob)
    })
  }

  if (
    mimeType.startsWith('text/') ||
    /\.(txt|md|log|json|xml|yaml|yml|csv|sh|py|js|ts|html|css)$/i.test(name)
  ) {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (ev) => resolve({ type: 'text', data: ev.target.result.slice(0, 600), name, size, mimeType })
      reader.readAsText(blob)
    })
  }

  return { type: 'other', data: null, name, size, mimeType }
}

// DELETE /challenges/:id  (admin only)
export const deleteChallenge = async (id) => {
  const res = await api.delete(`/challenges/${id}`)
  return res.data
}
