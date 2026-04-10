const { Challenge } = require('../models');
const path = require('path');
const fs = require('fs');

const getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.findAll();
    res.json(challenges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching challenges' });
  }
};

const createChallenge = async (req, res) => {
  const { title, description, type, flag, points_initial, points_min, decay, docker_image, docker_port_internal, start_time, end_time } = req.body;
  try {
    const challenge = await Challenge.create({
      title,
      description,
      type,
      flag,
      points_initial,
      points_min,
      decay,
      docker_image,
      docker_port_internal,
      file_path: null,
      start_time,
      end_time,
    });
    res.status(201).json(challenge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating challenge' });
  }
};

const uploadFile = async (req, res) => {
  const { challengeId } = req.body;
  
  if (!req.file) {
    return res.status(400).json({ message: 'No file provided' });
  }

  try {
    const challenge = await Challenge.findByPk(challengeId);
    if (!challenge) {
      // Delete uploaded file if challenge doesn't exist
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Challenge not found' });
    }

    // Store the relative file path for easy access
    const relativePath = `uploads/challenges/${req.file.filename}`;
    await Challenge.update({ file_path: relativePath }, { where: { id: challengeId } });
    
    res.json({ message: 'File uploaded', file_path: relativePath });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error(error);
    res.status(500).json({ message: 'Error uploading file' });
  }
};

const downloadFile = async (req, res) => {
  const { id } = req.params;
  
  try {
    const challenge = await Challenge.findByPk(id);
    
    if (!challenge || !challenge.file_path) {
      return res.status(404).json({ message: 'Challenge or file not found' });
    }

    // Construct absolute file path
    // From controllers/ -> src/ -> challenge-service/ -> CTF-Bakend/ -> open day/
    const filePath = path.join(__dirname, '../../../../', challenge.file_path);
    
    // Verify file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Prevent directory traversal attacks
    // From controllers/ -> src/ -> challenge-service/ -> CTF-Bakend/ -> open day/
    const uploadDir = path.join(__dirname, '../../../../uploads/challenges');
    const normalizedPath = path.normalize(filePath);
    const normalizedDir = path.normalize(uploadDir);
    
    if (!normalizedPath.startsWith(normalizedDir)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Download the file
    // Extract original filename by removing timestamp
    // Format: originalName-timestamp.ext -> originalName.ext
    const fileName = path.basename(filePath);
    const ext = path.extname(fileName);
    const nameWithoutExt = path.basename(fileName, ext);
    // Remove the timestamp suffix (e.g., "Arcade-1775676379182" -> "Arcade")
    const originalName = nameWithoutExt.replace(/-\d+$/, '');
    const originalFileName = `${originalName}${ext}`;
    
    // Use res.download() which properly sets Content-Disposition
    res.download(filePath, originalFileName, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error downloading file' });
  }
};

const updateChallenge = async (req, res) => {
  const { id } = req.params;
  const { title, description, type, flag, points_initial, points_min, decay, docker_image, docker_port_internal, start_time, end_time } = req.body;
  try {
    const challenge = await Challenge.findByPk(id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }
    await challenge.update({
      title,
      description,
      type,
      flag,
      points_initial,
      points_min,
      decay,
      docker_image,
      docker_port_internal,
      start_time: start_time || null,
      end_time: end_time || null,
    });
    res.json(challenge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating challenge' });
  }
};

const deleteChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findByPk(req.params.id);
    
    // Delete associated file if it exists
    if (challenge && challenge.file_path) {
      // From controllers/ -> src/ -> challenge-service/ -> CTF-Bakend/ -> open day/
      const filePath = path.join(__dirname, '../../../../', challenge.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    await Challenge.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Challenge deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting challenge' });
  }
};

module.exports = { getChallenges, createChallenge, uploadFile, updateChallenge, deleteChallenge, downloadFile };