import express from 'express';
import { BreakSession } from '../models/BreakSession.js';
import { DailyStats } from '../models/DailyStats.js';
import { UserStreak } from '../models/UserStreak.js';

const router = express.Router();

// Helper: Get tree species based on date or streak level
const TREE_SPECIES = [
  'pine',
  'oak',
  'sakura',
  'bonsai',
  'autumn_maple',
  'jacaranda',
  'golden_tree',
  'palm',
  'bamboo',
  'redwood',
];

function getTreeSpeciesForDate(dateStr) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % TREE_SPECIES.length;
  }
  return TREE_SPECIES[Math.abs(hash)];
}

function getGrowthStage(breaksCompleted) {
  if (breaksCompleted <= 0) return 0;
  if (breaksCompleted === 1) return 1; // Sprout
  if (breaksCompleted <= 3) return 2; // Small tree
  if (breaksCompleted <= 5) return 3; // Lush tree
  return 4; // Full blooming majestic tree
}

function getDayDifference(dateStr1, dateStr2) {
  if (!dateStr1 || !dateStr2) return null;
  const d1 = new Date(dateStr1);
  const d2 = new Date(dateStr2);
  const diffTime = Math.abs(d2 - d1);
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

// Health / Status
router.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: '20/20/20 Eye Break API is active',
  });
});

// Overview stats for the header / dashboard
router.get('/stats/overview', async (req, res) => {
  try {
    const userId = req.query.userId || 'default_user';
    const today = req.query.date || new Date().toISOString().split('T')[0];

    let userStreak = await UserStreak.findOne({ userId });
    if (!userStreak) {
      userStreak = await UserStreak.create({
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null,
      });
    }

    // Check if streak is broken due to inactivity (>1 day missed)
    if (userStreak.lastActiveDate && userStreak.currentStreak > 0) {
      const diff = getDayDifference(userStreak.lastActiveDate, today);
      if (diff > 1) {
        userStreak.currentStreak = 0;
        await userStreak.save();
      }
    }

    let todayStats = await DailyStats.findOne({ userId, date: today });
    if (!todayStats) {
      todayStats = await DailyStats.create({
        userId,
        date: today,
        breaksCompleted: 0,
        breaksSkipped: 0,
        streakDay: false,
        totalScreenTimeMinutes: 0,
        treeSpecies: getTreeSpeciesForDate(today),
        treeGrowthStage: 0,
      });
    }

    const totalSessions = await BreakSession.countDocuments({ userId, completed: true });

    res.json({
      success: true,
      data: {
        userId,
        currentStreak: userStreak.currentStreak,
        longestStreak: userStreak.longestStreak,
        lastActiveDate: userStreak.lastActiveDate,
        today: {
          date: todayStats.date,
          breaksCompleted: todayStats.breaksCompleted,
          breaksSkipped: todayStats.breaksSkipped,
          totalScreenTimeMinutes: todayStats.totalScreenTimeMinutes,
          treeSpecies: todayStats.treeSpecies,
          treeGrowthStage: todayStats.treeGrowthStage,
          streakDay: todayStats.streakDay,
        },
        totalBreaksCompletedAllTime: totalSessions,
      },
    });
  } catch (error) {
    console.error('Error fetching stats overview:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Record a break (completed or skipped)
router.post('/breaks/record', async (req, res) => {
  try {
    const {
      userId = 'default_user',
      date = new Date().toISOString().split('T')[0],
      completed = true,
      skipped = false,
      duration = 20,
      workDurationMinutes = 20,
    } = req.body;

    // 1. Save individual break session
    const treeSpecies = getTreeSpeciesForDate(date);
    const breakSession = await BreakSession.create({
      userId,
      date,
      completed,
      skipped,
      duration,
      workDurationMinutes,
      treeSpecies,
    });

    // 2. Update DailyStats
    let dailyStats = await DailyStats.findOne({ userId, date });
    if (!dailyStats) {
      dailyStats = new DailyStats({
        userId,
        date,
        breaksCompleted: 0,
        breaksSkipped: 0,
        totalScreenTimeMinutes: 0,
        treeSpecies,
        treeGrowthStage: 0,
      });
    }

    if (completed) {
      dailyStats.breaksCompleted += 1;
      dailyStats.totalScreenTimeMinutes += workDurationMinutes;
    }
    if (skipped) {
      dailyStats.breaksSkipped += 1;
    }

    // A streak day is achieved if there's at least 1 completed break and 0 skips for the day
    dailyStats.streakDay = dailyStats.breaksCompleted > 0 && dailyStats.breaksSkipped === 0;
    dailyStats.treeGrowthStage = getGrowthStage(dailyStats.breaksCompleted);
    dailyStats.treeSpecies = treeSpecies;
    await dailyStats.save();

    // 3. Update UserStreak
    let userStreak = await UserStreak.findOne({ userId });
    if (!userStreak) {
      userStreak = new UserStreak({ userId, currentStreak: 0, longestStreak: 0 });
    }

    let streakBroken = false;
    let streakIncreased = false;

    if (skipped) {
      // Skipping breaks breaks the current streak
      if (userStreak.currentStreak > 0) {
        userStreak.currentStreak = 0;
        streakBroken = true;
      }
      userStreak.totalBreaksSkippedAllTime = (userStreak.totalBreaksSkippedAllTime || 0) + 1;
    } else if (completed) {
      userStreak.totalBreaksCompletedAllTime = (userStreak.totalBreaksCompletedAllTime || 0) + 1;
      if (!userStreak.lastActiveDate) {
        userStreak.currentStreak = 1;
        streakIncreased = true;
      } else {
        const diff = getDayDifference(userStreak.lastActiveDate, date);
        if (diff === 1) {
          // Consecutive next day
          userStreak.currentStreak += 1;
          streakIncreased = true;
        } else if (diff === 0) {
          // Same day, streak already counted or initiated
          if (userStreak.currentStreak === 0 && dailyStats.breaksSkipped === 0) {
            userStreak.currentStreak = 1;
            streakIncreased = true;
          }
        } else {
          // Missed more than 1 day
          userStreak.currentStreak = 1;
          streakIncreased = true;
        }
      }
      userStreak.lastActiveDate = date;
      userStreak.longestStreak = Math.max(userStreak.longestStreak, userStreak.currentStreak);
    }

    await userStreak.save();

    res.json({
      success: true,
      data: {
        session: breakSession,
        dailyStats,
        userStreak: {
          currentStreak: userStreak.currentStreak,
          longestStreak: userStreak.longestStreak,
          streakBroken,
          streakIncreased,
        },
      },
    });
  } catch (error) {
    console.error('Error recording break:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Screen time / work timer heartbeat
router.post('/work/heartbeat', async (req, res) => {
  try {
    const {
      userId = 'default_user',
      date = new Date().toISOString().split('T')[0],
      minutes = 1,
    } = req.body;

    const dailyStats = await DailyStats.findOneAndUpdate(
      { userId, date },
      {
        $inc: { totalScreenTimeMinutes: minutes },
        $setOnInsert: {
          treeSpecies: getTreeSpeciesForDate(date),
          treeGrowthStage: 0,
          breaksCompleted: 0,
          breaksSkipped: 0,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, totalScreenTimeMinutes: dailyStats.totalScreenTimeMinutes });
  } catch (error) {
    console.error('Error updating screen time heartbeat:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Forest Garden view - get all daily stats (or past 60 days)
router.get('/stats/forest', async (req, res) => {
  try {
    const userId = req.query.userId || 'default_user';
    const limit = parseInt(req.query.limit, 10) || 90;

    const stats = await DailyStats.find({ userId })
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    res.json({
      success: true,
      data: stats.reverse(), // chronological order
    });
  } catch (error) {
    console.error('Error fetching forest stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Weekly Report - get last 7 or 14 days with compliance aggregation
router.get('/stats/weekly', async (req, res) => {
  try {
    const userId = req.query.userId || 'default_user';
    const days = parseInt(req.query.days, 10) || 7;

    // Generate dates for the past N days up to today
    const resultDays = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      resultDays.push(d.toISOString().split('T')[0]);
    }

    const stats = await DailyStats.find({
      userId,
      date: { $in: resultDays },
    }).lean();

    const statsMap = new Map();
    stats.forEach(s => statsMap.set(s.date, s));

    let totalCompleted = 0;
    let totalSkipped = 0;
    let totalScreenTime = 0;
    let streakDaysCount = 0;

    const formattedList = resultDays.map(date => {
      const entry = statsMap.get(date) || {
        date,
        breaksCompleted: 0,
        breaksSkipped: 0,
        totalScreenTimeMinutes: 0,
        streakDay: false,
        treeGrowthStage: 0,
        treeSpecies: getTreeSpeciesForDate(date),
      };

      totalCompleted += entry.breaksCompleted;
      totalSkipped += entry.breaksSkipped;
      totalScreenTime += entry.totalScreenTimeMinutes;
      if (entry.streakDay) streakDaysCount++;

      const totalAttempts = entry.breaksCompleted + entry.breaksSkipped;
      const dayCompliance = totalAttempts > 0
        ? Math.round((entry.breaksCompleted / totalAttempts) * 100)
        : 0;

      return {
        ...entry,
        dayCompliance,
      };
    });

    const totalPrompts = totalCompleted + totalSkipped;
    const weeklyComplianceRate = totalPrompts > 0
      ? Math.round((totalCompleted / totalPrompts) * 100)
      : 100;

    const userStreak = await UserStreak.findOne({ userId }).lean();

    res.json({
      success: true,
      data: {
        days: formattedList,
        summary: {
          totalCompleted,
          totalSkipped,
          totalScreenTime,
          complianceRate: weeklyComplianceRate,
          streakDaysCount,
          currentStreak: userStreak?.currentStreak || 0,
          longestStreak: userStreak?.longestStreak || 0,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching weekly report:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Reset / Seed for testing
router.post('/stats/seed-demo', async (req, res) => {
  try {
    const userId = req.body.userId || 'default_user';
    
    // Clear existing
    await BreakSession.deleteMany({ userId });
    await DailyStats.deleteMany({ userId });
    await UserStreak.deleteMany({ userId });

    const now = new Date();
    const demoDays = 14;

    for (let i = demoDays; i >= 1; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const completed = Math.floor(Math.random() * 6) + 3; // 3 to 8 breaks
      const skipped = i === 5 ? 1 : 0; // one day had a skip

      await DailyStats.create({
        userId,
        date: dateStr,
        breaksCompleted: completed,
        breaksSkipped: skipped,
        streakDay: skipped === 0 && completed > 0,
        totalScreenTimeMinutes: completed * 20 + 30,
        treeSpecies: getTreeSpeciesForDate(dateStr),
        treeGrowthStage: getGrowthStage(completed),
      });

      for (let s = 0; s < completed; s++) {
        await BreakSession.create({
          userId,
          date: dateStr,
          completed: true,
          skipped: false,
          duration: 20,
          workDurationMinutes: 20,
          treeSpecies: getTreeSpeciesForDate(dateStr),
        });
      }
    }

    await UserStreak.create({
      userId,
      currentStreak: 4,
      longestStreak: 8,
      lastActiveDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      totalBreaksCompletedAllTime: 64,
      totalBreaksSkippedAllTime: 1,
    });

    res.json({ success: true, message: 'Demo data seeded successfully!' });
  } catch (error) {
    console.error('Error seeding demo data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
