const { exec } = require('child_process');
const { Instance, Challenge } = require('../models');

let currentPort = parseInt(process.env.BASE_PORT) || 5000;
const activeInstances = new Map();

const startInstance = async (req, res) => {
  const { challengeId } = req.body;
  const userId = req.user.id;
  const key = `${userId}_${challengeId}`;
  if (activeInstances.has(key)) {
    return res.json({ port: activeInstances.get(key).port });
  }

  try {
    const challenge = await Challenge.findByPk(challengeId);
    if (!challenge || challenge.type !== 'docker') return res.status(400).json({ message: 'Invalid challenge' });

    const port = currentPort++;
    const containerId = await new Promise((resolve, reject) => {
      exec(`docker run -d -p ${port}:${challenge.docker_port_internal} --memory=512m --cpus=0.5 ${challenge.docker_image}`, (error, stdout) => {
        if (error) reject(error);
        resolve(stdout.trim());
      });
    });

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await Instance.create({
      user_id: userId,
      challenge_id: challengeId,
      container_id: containerId,
      port,
      expires_at: expiresAt,
    });

    activeInstances.set(key, { containerId, port, timer: setTimeout(() => stopInstanceInternal(key), 10 * 60 * 1000) });

    setTimeout(() => {
      exec(`docker rm -f ${containerId}`);
      activeInstances.delete(key);
    }, 30 * 60 * 1000);

    res.json({ port });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error starting instance' });
  }
};

const stopInstance = async (req, res) => {
  const { challengeId } = req.body;
  const userId = req.user.id;
  const key = `${userId}_${challengeId}`;
  if (!activeInstances.has(key)) return res.json({ message: 'No active instance' });

  stopInstanceInternal(key);
  res.json({ message: 'Stopped' });
};

const stopInstanceInternal = (key) => {
  const instance = activeInstances.get(key);
  if (instance) {
    exec(`docker stop ${instance.containerId}`);
    clearTimeout(instance.timer);
    activeInstances.delete(key);
  }
};

module.exports = { startInstance, stopInstance };