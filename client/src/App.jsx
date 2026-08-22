import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import TimerScreen from './components/TimerScreen';
import BreakOverlay from './components/BreakOverlay';
import ForestView from './components/ForestView';
import WeeklyReport from './components/WeeklyReport';
import {
  fetchOverview,
  fetchForest,
  fetchWeekly,
  recordBreakSession,
  sendHeartbeat,
  seedDemo,
} from './api';

const WORK_DURATION_DEFAULT = 20 * 60; // 20 minutes (1200s)

export default function App() {
  const [activeTab, setActiveTab] = useState('timer'); // 'timer' | 'forest' | 'report'
  const [remainingSeconds, setRemainingSeconds] = useState(WORK_DURATION_DEFAULT);
  const [workDuration, setWorkDuration] = useState(WORK_DURATION_DEFAULT);
  const [isRunning, setIsRunning] = useState(false);
  const [isPausedByVisibility, setIsPausedByVisibility] = useState(false);
  const [pauseOnHidden, setPauseOnHidden] = useState(true);
  const [isBreakActive, setIsBreakActive] = useState(false);

  // Server state
  const [serverConnected, setServerConnected] = useState(true);
  const [todayStats, setTodayStats] = useState({
    date: new Date().toISOString().split('T')[0],
    breaksCompleted: 0,
    breaksSkipped: 0,
    totalScreenTimeMinutes: 0,
    treeSpecies: 'pine',
    treeGrowthStage: 0,
    streakDay: false,
  });
  const [userStreak, setUserStreak] = useState({
    currentStreak: 0,
    longestStreak: 0,
    totalBreaksCompletedAllTime: 0,
    totalBreaksSkippedAllTime: 0,
  });
  const [forestData, setForestData] = useState([]);
  const [weeklyData, setWeeklyData] = useState(null);

  // Web Worker ref
  const workerRef = useRef(null);
  const isRunningRef = useRef(isRunning);
  isRunningRef.current = isRunning;
  const pauseOnHiddenRef = useRef(pauseOnHidden);
  pauseOnHiddenRef.current = pauseOnHidden;

  // Screen time heartbeat tracker
  const minuteTrackerRef = useRef(0);

  // 1. Initialize Web Worker
  useEffect(() => {
    try {
      const worker = new Worker(new URL('./worker.js', import.meta.url), {
        type: 'module',
      });
      workerRef.current = worker;

      worker.onmessage = (e) => {
        const { type, remainingSeconds: secs } = e.data;
        if (type === 'TICK') {
          setRemainingSeconds(secs);
          // Every 60s of active work, send heartbeat to server
          minuteTrackerRef.current += 1;
          if (minuteTrackerRef.current >= 60) {
            minuteTrackerRef.current = 0;
            sendHeartbeat(1).catch((err) => console.warn('Heartbeat error:', err));
          }
        } else if (type === 'FINISH') {
          setIsRunning(false);
          setRemainingSeconds(0);
          setIsBreakActive(true);
        } else if (type === 'RESET') {
          setRemainingSeconds(secs);
          setIsRunning(false);
        }
      };

      return () => {
        worker.terminate();
      };
    } catch (err) {
      console.error('Failed to initialize Web Worker:', err);
    }
  }, []);

  // 2. Page Visibility API handling
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!pauseOnHiddenRef.current) return;

      if (document.hidden) {
        if (isRunningRef.current) {
          workerRef.current?.postMessage({ type: 'PAUSE' });
          setIsRunning(false);
          setIsPausedByVisibility(true);
        }
      } else {
        if (isPausedByVisibility) {
          workerRef.current?.postMessage({ type: 'RESUME' });
          setIsRunning(true);
          setIsPausedByVisibility(false);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPausedByVisibility]);

  // 3. Fetch initial data from Backend
  const fetchAllData = async () => {
    try {
      // Overview
      const overviewRes = await fetchOverview();
      if (overviewRes.success) {
        setTodayStats(overviewRes.data.today);
        setUserStreak({
          currentStreak: overviewRes.data.currentStreak,
          longestStreak: overviewRes.data.longestStreak,
          totalBreaksCompletedAllTime: overviewRes.data.totalBreaksCompletedAllTime,
        });
        setServerConnected(true);
      }

      // Forest
      const fRes = await fetchForest();
      if (fRes.success) {
        setForestData(fRes.data);
      }

      // Weekly
      const wRes = await fetchWeekly();
      if (wRes.success) {
        setWeeklyData(wRes.data);
      }
    } catch (err) {
      console.warn('API error (backend may be loading):', err.message);
      setServerConnected(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // 4. Timer Controls
  const handleStartTimer = () => {
    setIsPausedByVisibility(false);
    setIsRunning(true);
    workerRef.current?.postMessage({
      type: 'START',
      payload: { duration: remainingSeconds || workDuration },
    });
  };

  const handlePauseTimer = () => {
    setIsRunning(false);
    setIsPausedByVisibility(false);
    workerRef.current?.postMessage({ type: 'PAUSE' });
  };

  const handleResetTimer = (newDuration = WORK_DURATION_DEFAULT) => {
    setIsRunning(false);
    setIsPausedByVisibility(false);
    setWorkDuration(newDuration);
    setRemainingSeconds(newDuration);
    workerRef.current?.postMessage({
      type: 'RESET',
      payload: { duration: newDuration },
    });
  };

  // Demo timer helper: set to small seconds for instant cycle validation
  const handleSetDemoTimer = (secs = 5) => {
    setWorkDuration(secs);
    setRemainingSeconds(secs);
    setIsRunning(true);
    setIsPausedByVisibility(false);
    workerRef.current?.postMessage({
      type: 'START',
      payload: { duration: secs },
    });
  };

  const handleTriggerBreakNow = () => {
    setIsRunning(false);
    setIsBreakActive(true);
  };

  // 5. Complete Break Handler
  const handleCompleteBreak = async () => {
    setIsBreakActive(false);

    try {
      const res = await recordBreakSession({
        completed: true,
        skipped: false,
        duration: 20,
        workDurationMinutes: 20,
      });

      if (res.success) {
        setTodayStats(res.data.dailyStats);
        setUserStreak((prev) => ({
          ...prev,
          currentStreak: res.data.userStreak.currentStreak,
          longestStreak: res.data.userStreak.longestStreak,
          totalBreaksCompletedAllTime: (prev.totalBreaksCompletedAllTime || 0) + 1,
        }));
        fetchAllData();
      }
    } catch (err) {
      console.error('Error logging completed break:', err);
      // Fallback local update
      setTodayStats((prev) => ({
        ...prev,
        breaksCompleted: prev.breaksCompleted + 1,
        treeGrowthStage: Math.min(4, prev.treeGrowthStage + 1),
      }));
    }

    // Auto-restart work cycle per rule specification
    handleResetTimer(WORK_DURATION_DEFAULT);
    handleStartTimer();
  };

  // 6. Skip Break Handler
  const handleSkipBreak = async () => {
    setIsBreakActive(false);

    try {
      const res = await recordBreakSession({
        completed: false,
        skipped: true,
        duration: 0,
      });

      if (res.success) {
        setTodayStats(res.data.dailyStats);
        setUserStreak((prev) => ({
          ...prev,
          currentStreak: res.data.userStreak.currentStreak,
          longestStreak: res.data.userStreak.longestStreak,
          totalBreaksSkippedAllTime: (prev.totalBreaksSkippedAllTime || 0) + 1,
        }));
        fetchAllData();
      }
    } catch (err) {
      console.error('Error logging skipped break:', err);
    }

    handleResetTimer(WORK_DURATION_DEFAULT);
    handleStartTimer();
  };

  // 7. Seed Demo Data
  const handleSeedDemoData = async () => {
    try {
      const res = await seedDemo('default_user');
      if (res.success) {
        await fetchAllData();
      }
    } catch (e) {
      console.error('Error seeding demo data:', e);
    }
  };

  return (
    <div className="app-layout">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentStreak={userStreak?.currentStreak || 0}
        serverConnected={serverConnected}
      />

      <main className="app-main-content">
        {activeTab === 'timer' && (
          <TimerScreen
            remainingSeconds={remainingSeconds}
            workDuration={workDuration}
            isRunning={isRunning}
            isPausedByVisibility={isPausedByVisibility}
            pauseOnHidden={pauseOnHidden}
            setPauseOnHidden={setPauseOnHidden}
            onStart={handleStartTimer}
            onPause={handlePauseTimer}
            onReset={() => handleResetTimer(WORK_DURATION_DEFAULT)}
            onTriggerBreakNow={handleTriggerBreakNow}
            onSetDemoTimer={handleSetDemoTimer}
            todayStats={todayStats}
            userStreak={userStreak}
          />
        )}

        {activeTab === 'forest' && (
          <ForestView
            forestData={forestData}
            userStreak={userStreak}
            onRefresh={fetchAllData}
            onSeedDemoData={handleSeedDemoData}
          />
        )}

        {activeTab === 'report' && (
          <WeeklyReport
            weeklyData={weeklyData}
            onRefresh={fetchAllData}
          />
        )}
      </main>

      {/* Fullscreen Break Takeover Overlay */}
      <BreakOverlay
        isOpen={isBreakActive}
        todayStats={todayStats}
        currentStreak={userStreak?.currentStreak || 0}
        onCompleteBreak={handleCompleteBreak}
        onSkipBreak={handleSkipBreak}
      />
    </div>
  );
}
