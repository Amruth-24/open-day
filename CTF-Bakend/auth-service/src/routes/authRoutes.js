const express = require('express');
const { register, login, getUsers, getPlayers, deleteUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// Any authenticated user can fetch the player list (id + email only, no passwords)
router.get('/players', authenticateToken, getPlayers);

// Admin-only routes
router.get('/users', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, getUsers);

router.delete('/users/:id', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, deleteUser);

module.exports = router;