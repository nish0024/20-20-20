import mongoose from 'mongoose';

const dailyStatsSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'default_user',
    index: true,
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
    index: true,
  },
  breaksCompleted: {
    type: Number,
    default: 0,
  },
  breaksSkipped: {
    type: Number,
    default: 0,
  },
  streakDay: {
    type: Boolean,
    default: false,
  },
  totalScreenTimeMinutes: {
    type: Number,
    default: 0,
  },
  treeSpecies: {
    type: String,
    default: 'pine',
  },
  treeGrowthStage: {
    type: Number, // 0 = seed, 1 = sapling, 2 = young tree, 3 = mature tree, 4 = blooming/majestic tree
    default: 0,
  },
}, { timestamps: true });

// Ensure unique compound index on userId + date
dailyStatsSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyStats = mongoose.model('DailyStats', dailyStatsSchema);
