import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  BellRing,
  Sparkles,
  Zap,
  Flame,
  Info,
  ShieldCheck,
  Eye,
  CheckCircle,
} from 'lucide-react';
import TreeIllustration, { SPECIES_PALETTES } from './TreeIllustration';
import { unlockAudio, playBreakStartSound } from '../utils/audio';
import { requestNotificationPermission } from '../utils/notifications';

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TimerScreen({
  remainingSeconds,
  workDuration,
  isRunning,
  isPausedByVisibility,
  pauseOnHidden,
  setPauseOnHidden,
  onStart,
  onPause,
  onReset,
  onTriggerBreakNow,
  onSetDemoTimer,
  todayStats,
  userStreak,
}) {
  const [notifState, setNotifState] = useState(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [showHealthInfo, setShowHealthInfo] = useState(false);

  const progressPercent = workDuration > 0
    ? ((workDuration - remainingSeconds) / workDuration) * 100
    : 0;

  const currentStreak = userStreak?.currentStreak || 0;
  const longestStreak = userStreak?.longestStreak || 0;
  const treeSpecies = todayStats?.treeSpecies || 'pine';
  const treeGrowthStage = todayStats?.treeGrowthStage ?? 0;
  const speciesInfo = SPECIES_PALETTES[treeSpecies] || SPECIES_PALETTES.pine;

  const handleEnableNotifications = async () => {
    const res = await requestNotificationPermission();
    setNotifState(res);
  };

  const handleStartClicked = () => {
    unlockAudio();
    onStart();
  };

  return (
    <div className="timer-screen-container">
      {/* Top Banner for Notifications if not granted */}
      {notifState !== 'granted' && notifState !== 'unsupported' && (
        <div className="notification-banner">
          <div className="banner-text">
            <Bell className="w-4 h-4 text-emerald-400" />
            <span>Enable desktop notifications to get alerted even when coding in other windows:</span>
          </div>
          <button
            id="enable-notifs-btn"
            className="btn btn-sm btn-outline-emerald"
            onClick={handleEnableNotifications}
          >
            Allow Notifications
          </button>
        </div>
      )}

      {/* Visibility Status Indicator */}
      {isPausedByVisibility && (
        <div className="visibility-pause-banner animate-fade-in">
          <Info className="w-4 h-4 text-amber-400" />
          <span>Timer auto-paused because tab was backgrounded (Page Visibility API active). Focusing resumes timer.</span>
        </div>
      )}

      {/* Main Timer Display Card */}
      <div className="timer-main-card">
        {/* Streak & Today's Metric Badges */}
        <div className="timer-badges-row">
          <div className="metric-pill streak-pill">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
            <span>
              Streak: <strong>{currentStreak}</strong> {currentStreak === 1 ? 'day' : 'days'}
            </span>
            {longestStreak > currentStreak && (
              <span className="best-streak-tag">Best: {longestStreak}d</span>
            )}
          </div>

          <div className="metric-pill completed-pill">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>
              Breaks Today: <strong>{todayStats?.breaksCompleted || 0}</strong>
            </span>
          </div>
        </div>

        {/* Circular Countdown Progress Ring */}
        <div className="timer-circle-wrapper">
          <svg className="timer-circle-svg" width="300" height="300">
            <circle
              className="timer-bg-circle"
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="12"
              fill="transparent"
              r="135"
              cx="150"
              cy="150"
            />
            <circle
              className="timer-fg-circle"
              stroke="url(#timerGradient)"
              strokeWidth="12"
              strokeDasharray={2 * Math.PI * 135}
              strokeDashoffset={2 * Math.PI * 135 * (1 - progressPercent / 100)}
              strokeLinecap="round"
              fill="transparent"
              r="135"
              cx="150"
              cy="150"
            />
            <defs>
              <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#059669" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>

          {/* Central Timer Stats */}
          <div className="timer-center-content">
            <div className="timer-label">
              {isRunning ? 'FOCUS SESSION' : isPausedByVisibility ? 'PAUSED (AWAY)' : 'READY TO FOCUS'}
            </div>
            <div className="timer-digital-clock" id="timer-display">
              {formatTime(remainingSeconds)}
            </div>
            <div className="timer-subtext">
              Target: 20m Work • 20s Break
            </div>
          </div>
        </div>

        {/* Primary Controls */}
        <div className="timer-controls-row">
          {!isRunning ? (
            <button
              id="start-timer-btn"
              className="btn btn-primary btn-xl btn-glow"
              onClick={handleStartClicked}
            >
              <Play className="w-6 h-6 fill-white" />
              <span>Start 20m Focus</span>
            </button>
          ) : (
            <button
              id="pause-timer-btn"
              className="btn btn-warning btn-xl"
              onClick={onPause}
            >
              <Pause className="w-6 h-6 fill-white" />
              <span>Pause Timer</span>
            </button>
          )}

          <button
            id="reset-timer-btn"
            className="btn btn-icon btn-secondary"
            onClick={onReset}
            title="Reset to 20:00"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Testing Bar for Reviewers */}
        <div className="quick-test-bar">
          <span className="quick-test-label">Developer / Demo Testing:</span>
          <button
            id="test-5s-btn"
            className="btn btn-xs btn-ghost"
            onClick={() => onSetDemoTimer(5)}
            title="Sets timer to 5s to quickly test the 20-min cycle completion"
          >
            ⚡ 5-Sec Work Test
          </button>
          <button
            id="trigger-break-now-btn"
            className="btn btn-xs btn-ghost"
            onClick={onTriggerBreakNow}
            title="Instantly triggers the 20s fullscreen break overlay"
          >
            👀 Trigger Break Overlay Now
          </button>
        </div>
      </div>

      {/* Side-by-side Widgets: Today's Tree Growth & Retinal Care Tip */}
      <div className="timer-widgets-grid">
        {/* Today's Garden Tree Widget */}
        <div className="widget-card tree-growth-widget">
          <div className="widget-header">
            <div className="widget-title">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Today's Tree: {speciesInfo.name}</span>
            </div>
            <span className="badge-stage">Stage {treeGrowthStage}/4</span>
          </div>

          <div className="tree-preview-container">
            <TreeIllustration
              species={treeSpecies}
              stage={treeGrowthStage}
              size="md"
              animate={true}
            />
          </div>

          <div className="tree-progress-details">
            <div className="tree-progress-bar-bg">
              <div
                className="tree-progress-bar-fg"
                style={{ width: `${Math.min(100, (treeGrowthStage / 4) * 100)}%` }}
              />
            </div>
            <p className="tree-hint">
              {treeGrowthStage === 0 && 'Take 1 break to sprout your seed into a sapling!'}
              {treeGrowthStage === 1 && 'Complete 2 more breaks to grow strong branches.'}
              {treeGrowthStage === 2 && 'Complete 2 more breaks for a full flourishing canopy.'}
              {treeGrowthStage === 3 && 'Complete 1 more break to unlock a Majestic Blooming Tree! 🌟'}
              {treeGrowthStage >= 4 && '✨ Majestic Tree fully blossomed! Planted in your Garden.'}
            </p>
          </div>
        </div>

        {/* Retinal Care / Health Tips Widget */}
        <div className="widget-card health-widget">
          <div className="widget-header">
            <div className="widget-title">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>Retinal & Myopia Health</span>
            </div>
            <button
              className="btn btn-xs btn-ghost text-sky-400"
              onClick={() => setShowHealthInfo(!showHealthInfo)}
            >
              {showHealthInfo ? 'Hide Details' : 'Why 20/20/20?'}
            </button>
          </div>

          <div className="health-content">
            <div className="health-point">
              <div className="bullet-dot" />
              <div>
                <strong>Ciliary Muscle Relaxation:</strong> Focusing closer than 20 inches constantly contracts your eye lens, increasing axial strain and myopia progression.
              </div>
            </div>
            <div className="health-point">
              <div className="bullet-dot" />
              <div>
                <strong>Retinal Lattice Protection:</strong> High myopia elongates the eyeball, thinning the peripheral retina. Enforcing breaks reduces vitreous traction and lattice hole risks.
              </div>
            </div>

            {showHealthInfo && (
              <div className="extra-health-details animate-fade-in">
                <p className="quote-text">
                  "Looking 20 feet away allows the ciliary accommodation reflex to completely disengage, restoring natural tear film and eye pressure balance."
                </p>
              </div>
            )}
          </div>

          {/* Visibility Toggle setting */}
          <div className="settings-inline-toggle">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={pauseOnHidden}
                onChange={(e) => setPauseOnHidden(e.target.checked)}
              />
              <span className="toggle-text">
                Pause timer when tab is inactive (Page Visibility API)
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
