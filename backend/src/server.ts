import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';

import activityRoutes from './routes/activity.routes';
import registrationRoutes from './routes/registration.routes';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || '';

// Middleware
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json()); 

// Test Route
app.get('/', (_req, res) => {
  res.send('API running');
});

// Routes: ประกาศ Route ทั้งหมดที่นี่ (ก่อน start server)
app.use('/api/activities', activityRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes); 

// Static Files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Database Connection
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected ✅');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} 🚀`);
});