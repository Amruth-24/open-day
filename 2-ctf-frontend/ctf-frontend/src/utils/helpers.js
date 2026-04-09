// Calculate current score using backend's dynamic scoring formula:
// score = max(points_min, points_initial - solveCount * decay)
export const calcScore = (challenge, solveCount = 0) => {
  if (!challenge) return 0
  const { points_initial = 500, points_min = 100, decay = 50 } = challenge
  return Math.max(points_min, points_initial - solveCount * decay)
}

// Map challenge type to display category color class
export const getCategoryClass = (type) => {
  const map = {
    docker: 'cat-docker',
    static: 'cat-static',
    web: 'cat-web',
    pwn: 'cat-pwn',
    crypto: 'cat-crypto',
    rev: 'cat-rev',
    forensics: 'cat-forensics',
    misc: 'cat-misc',
  }
  return map[type?.toLowerCase()] || 'cat-misc'
}

// Get display label for challenge type
export const getTypeLabel = (type) => {
  const map = {
    docker: 'DOCKER',
    static: 'STATIC',
  }
  return map[type] || type?.toUpperCase() || 'UNKNOWN'
}

// Format date for display
export const formatDate = (dateStr) => {
  if (!dateStr) return null
  try {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

// Format relative time (e.g. "2 hours ago")
export const timeAgo = (dateStr) => {
  if (!dateStr) return ''
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.floor((now - then) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

// Truncate long text
export const truncate = (str, n = 120) =>
  str?.length > n ? str.slice(0, n) + '…' : str

// Check if contest window is active for a challenge
export const isChallengeActive = (challenge) => {
  const now = new Date()
  if (challenge.start_time && now < new Date(challenge.start_time)) return false
  if (challenge.end_time && now > new Date(challenge.end_time)) return false
  return true
}

// Extract email prefix for display (since backend has no username field)
export const emailToHandle = (email) => {
  if (!email) return 'agent'
  return email.split('@')[0]
}
