require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Request logging for dev
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Import Routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

// Map Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Catch-all route handler for undefined endpoints
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Resource not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error occurred' });
});

const PORT = process.env.PORT || 5001;

// Connect to Database first, then boot server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running in production-ready mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed. Exiting server...', err);
    process.exit(1);
  });
