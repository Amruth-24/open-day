const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const dockerRoutes = require('./routes/dockerRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/docker', dockerRoutes);

const PORT = process.env.PORT || 3004;

app.listen(PORT, () => {
  console.log(`Docker manager running on port ${PORT}`);
});