import api from './api'

// GET /submit/leaderboard
// Response: [{ user_id, score, solved, solvedChallenges[], rank }]
export const getLeaderboard = async () => {
  const res = await api.get('/submit/leaderboard')
  return res.data
}

// GET /auth/players
// Response: [{ id, email }]  (no passwords — available to all authenticated users)
export const getPlayers = async () => {
  const res = await api.get('/auth/players')
  return res.data
}