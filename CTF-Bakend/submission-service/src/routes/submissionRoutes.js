const express = require('express');
const { submitFlag, getLeaderboard, getSolved } = require('../controllers/submissionController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /submit — submit a flag
router.post('/', authenticateToken, submitFlag);

// GET /submit/solved — get list of challenge IDs user has solved
router.get('/solved', authenticateToken, getSolved);

// GET /submit/leaderboard — get ranked scores for all users
router.get('/leaderboard', authenticateToken, getLeaderboard);

module.exports = router;