import api from './api'

// POST /submit
// Requires: Authorization: Bearer <token>
// Body: { challengeId: number, flag: string }
// Response on correct: { message: 'Correct', score: number }
// Response on incorrect: { message: 'Incorrect' }
// Response on errors: { message: 'Contest not started' | 'Contest ended' | 'Challenge not found' }
export const submitFlag = async (challengeId, flag) => {
  const res = await api.post('/submit', { challengeId, flag })
  return res.data
}

// GET /submit/solved
// Requires: Authorization: Bearer <token>
// Response: { solvedChallenges: [id1, id2, ...] }
export const getSolvedChallenges = async () => {
  const res = await api.get('/submit/solved')
  return res.data.solvedChallenges
}
