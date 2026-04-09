const express = require('express');
const { startInstance, stopInstance } = require('../controllers/dockerController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/start', authenticateToken, startInstance);
router.post('/stop', authenticateToken, stopInstance);

module.exports = router;