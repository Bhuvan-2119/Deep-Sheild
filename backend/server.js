const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const reportRoutes = require('./routes/reportRoutes');
const voteRoutes = require('./routes/voteRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Load configuration before reading PORT or any other environment variable.
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'File is too large. The maximum upload size is 50 MB.'
      : err.message;
    return res.status(400).json({ message });
  }

  if (err.message && err.message.startsWith('Invalid file type')) {
    return res.status(400).json({ message: err.message });
  }

  console.error(err.stack || err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'DeepShield API is running' });
});

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`DeepShield API running on http://localhost:${PORT}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Stop the existing DeepShield server or set a different PORT in backend/.env.`);
      } else {
        console.error('Server startup error:', error);
      }
      process.exitCode = 1;
    });
  } catch (error) {
    console.error(`Unable to connect to MongoDB: ${error.message}`);
    process.exitCode = 1;
  }
};

if (require.main === module) startServer();

module.exports = { app, startServer };
