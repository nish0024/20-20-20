import mongoose from 'mongoose';

const userStreakSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'default_user',
    unique: true,
    index: true,
  },
  currentStreak: {
    type: Number,
    default: 0,
  },
  longestStreak: {
    type: Number,
    default: 0,
  },
  lastActiveDate: {
    type: String, // YYYY-MM-DD
    default: null,
  },
  totalBreaksCompletedAllTime: {
    type: Number,
    default: 0,
  },
  totalBreaksSkippedAllTime: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

export const UserStreak = mongoose.model('UserStreak', userStreakSchema);
