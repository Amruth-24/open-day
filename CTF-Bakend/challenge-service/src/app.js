const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const challengeRoutes = require('./routes/challengeRoutes');

dotenv.config();

const app = express();

// CORS configuration - expose Content-Disposition header
app.use(cors({
  exposedHeaders: ['Content-Disposition', 'Content-Type']
}));

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Routes MUST come before static file serving
app.use('/challenges', challengeRoutes);

// Serve uploaded files statically
// From app.js (src/) -> src/ -> challenge-service/ -> CTF-Bakend/ -> open day/
const uploadsPath = path.join(__dirname, '../../../../uploads');
app.use('/uploads', express.static(uploadsPath));

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Challenge service running on port ${PORT}`);
});