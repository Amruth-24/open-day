const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { authenticateToken } = require('./middleware/auth');

dotenv.config();

const app = express();

app.use(cors({
  exposedHeaders: ['Content-Disposition', 'Content-Type']
}));

// AUTH ROUTES (no body parsing here!)
app.use('/auth', createProxyMiddleware({
  target: process.env.AUTH_SERVICE,
  changeOrigin: true,
  // pathRewrite: { '^/auth': '' }
}));

// NOW enable JSON parsing AFTER auth routes
// app.use(express.json());

// PROTECTED ROUTES
app.use('/challenges', authenticateToken, createProxyMiddleware({
  target: process.env.CHALLENGE_SERVICE,
  changeOrigin: true,
  // pathRewrite: { '^/challenges': '' }
}));

app.use('/submit', authenticateToken, createProxyMiddleware({
  target: process.env.SUBMISSION_SERVICE,
  changeOrigin: true,
  // pathRewrite: { '^/submit': '' }
}));

app.use('/docker', authenticateToken, createProxyMiddleware({
  target: process.env.DOCKER_SERVICE,
  changeOrigin: true,
  // pathRewrite: { '^/docker': '' }
}));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});