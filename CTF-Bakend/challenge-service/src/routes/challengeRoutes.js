const express = require('express');
const path = require('path');
const fs = require('fs');
const { getChallenges, createChallenge, uploadFile, updateChallenge, deleteChallenge, downloadFile } = require('../controllers/challengeController');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');

// Calculate uploads directory
// From routes/ -> src/ -> challenge-service/ -> CTF-Bakend/ -> open day/
const uploadsDir = path.join(__dirname, '../../../../uploads/challenges');

// Ensure the directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Double-check and create directory if needed
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Preserve original filename with timestamp to avoid conflicts
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

const router = express.Router();

router.get('/', authenticateToken, getChallenges);
router.post('/', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, createChallenge);
router.post('/upload', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, upload.single('file'), uploadFile);
router.get('/:id/download', authenticateToken, downloadFile);
router.put('/:id', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, updateChallenge);
router.delete('/:id', authenticateToken, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}, deleteChallenge);

module.exports = router;