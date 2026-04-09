const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const submissionRoutes = require('./routes/submissionRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/submit', submissionRoutes);

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
  console.log(`Submission service running on port ${PORT}`);
});