import mongoose from 'mongoose';

const breakSessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'default_user',
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
    index: true,
  },
  completed: {
    type: Boolean,
    required: true,
  },
  skipped: {
    type: Boolean,
    default: false,
  },
  duration: {
    type: Number, // in seconds
    default: 20,
  },
  workDurationMinutes: {
    type: Number,
    default: 20,
  },
  treeSpecies: {
    type: String,
    default: 'pine',
  },
}, { timestamps: true });

export const BreakSession = mongoose.model('BreakSession', breakSessionSchema);
