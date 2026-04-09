const { Submission, Challenge } = require('../models');

const submitFlag = async (req, res) => {
  const { challengeId, flag } = req.body;
  const userId = req.user.id;
  try {
    const challenge = await Challenge.findByPk(challengeId);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });

    const now = new Date();
    if (challenge.start_time && now < challenge.start_time) return res.status(403).json({ message: 'Contest not started' });
    if (challenge.end_time && now > challenge.end_time) return res.status(403).json({ message: 'Contest ended' });

    const status = challenge.flag === flag ? 'correct' : 'incorrect';
    const submission = await Submission.create({
      user_id: userId,
      challenge_id: challengeId,
      status,
      submitted_flag: flag,
    });

    if (status === 'correct') {
      const solveCount = await Submission.count({
        where: { challenge_id: challengeId, status: 'correct' }
      });
      const score = Math.max(challenge.points_min, challenge.points_initial - (solveCount * challenge.decay));
      res.json({ message: 'Correct', score });
    } else {
      res.json({ message: 'Incorrect' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting flag' });
  }
};

// GET /submit/leaderboard
// Returns ranked list of users by score based on their correct submissions.
// Uses dynamic scoring formula: max(points_min, points_initial - solveCount * decay)
const getLeaderboard = async (req, res) => {
  try {
    // Fetch all correct submissions
    const allCorrect = await Submission.findAll({
      where: { status: 'correct' },
      attributes: ['user_id', 'challenge_id', 'created_at'],
      order: [['created_at', 'ASC']],
    });

    // Fetch all challenges for their point values
    const challenges = await Challenge.findAll({
      attributes: ['id', 'title', 'points_initial', 'points_min', 'decay'],
    });
    const challengeMap = {};
    challenges.forEach((c) => { challengeMap[c.id] = c; });

    // Deduplicate: keep only the FIRST correct solve per (user, challenge)
    const seenSolves = new Set();
    const uniqueSolves = [];
    for (const sub of allCorrect) {
      const key = `${sub.user_id}-${sub.challenge_id}`;
      if (!seenSolves.has(key)) {
        seenSolves.add(key);
        uniqueSolves.push(sub);
      }
    }

    // Count total unique correct solvers per challenge (for dynamic scoring)
    const solveCountPerChallenge = {};
    for (const sub of uniqueSolves) {
      solveCountPerChallenge[sub.challenge_id] = (solveCountPerChallenge[sub.challenge_id] || 0) + 1;
    }

    // Aggregate per user
    const userStats = {};
    for (const sub of uniqueSolves) {
      if (!userStats[sub.user_id]) {
        userStats[sub.user_id] = { user_id: sub.user_id, score: 0, solved: 0, solvedChallenges: [] };
      }
      const ch = challengeMap[sub.challenge_id];
      if (ch) {
        const totalSolvers = solveCountPerChallenge[sub.challenge_id] || 1;
        const pts = Math.max(
          ch.points_min || 0,
          (ch.points_initial || 0) - totalSolvers * (ch.decay || 0)
        );
        userStats[sub.user_id].score += pts;
        userStats[sub.user_id].solvedChallenges.push(ch.title);
      }
      userStats[sub.user_id].solved += 1;
    }

    // Sort by score desc, assign ranks
    const leaderboard = Object.values(userStats)
      .sort((a, b) => b.score - a.score || a.user_id - b.user_id)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    res.json(leaderboard);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
};

// GET /submit/solved
// Returns list of challenge IDs the current user has solved correctly
const getSolved = async (req, res) => {
  try {
    const userId = req.user.id;
    const solvedSubmissions = await Submission.findAll({
      where: { user_id: userId, status: 'correct' },
      attributes: ['challenge_id'],
      raw: true,
    });
    const solvedChallenges = solvedSubmissions.map(sub => sub.challenge_id);
    res.json({ solvedChallenges });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching solved challenges' });
  }
};

module.exports = { submitFlag, getLeaderboard, getSolved };