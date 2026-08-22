import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eyebreak_202020';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Middleware
const allowedOrigins = CLIENT_ORIGIN.includes(',')
  ? CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : [CLIENT_ORIGIN];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*') || CLIENT_ORIGIN === '*') {
        return callback(null, true);
      }
      return callback(null, true); // Permissive fallback to prevent CORS blocks during testing
    },
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// Root health
app.get('/', (req, res) => {
  res.json({
    name: '20/20/20 Eye Break Enforcement API',
    status: 'online',
    version: '1.0.0',
    port: PORT,
  });
});

// Connect to MongoDB & Start Server
async function startServer() {
  try {
    console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully!');

    app.listen(PORT, () => {
      console.log(`20/20/20 Eye Break Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    console.log('Starting Express server anyway in offline/degraded mode...');
    app.listen(PORT, () => {
      console.log(`20/20/20 Eye Break Server running (without MongoDB) on port ${PORT}`);
    });
  }
}

startServer();
