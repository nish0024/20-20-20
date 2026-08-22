import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Eye, ShieldAlert, CheckCircle2, Sparkles, Wind, AlertTriangle, X } from 'lucide-react';
import TreeIllustration, { SPECIES_PALETTES } from './TreeIllustration';
import { playBreakStartSound, playBreakCompleteSound, playWarningSound } from '../utils/audio';
import { startTabTitleFlash, stopTabTitleFlash, showBreakNotification } from '../utils/notifications';

const BREAK_DURATION = 20; // 20 seconds

const EYE_TIPS = [
  'Look at an object at least 20 feet (6 meters) away across the room or out a window.',
  'Blink slowly and gently 5 times to naturally re-lubricate your eye surface.',
  'Let your ciliary muscles completely relax from near-focus strain.',
  'Roll your eyes in a slow, gentle circle clockwise, then counter-clockwise.',
  'Breathe deeply and soften your jaw and shoulder tension.',
];

export default function BreakOverlay({
  isOpen,
  todayStats,
  currentStreak,
  onCompleteBreak,
  onSkipBreak,
}) {
  const [secondsLeft, setSecondsLeft] = useState(BREAK_DURATION);
  const [isFinished, setIsFinished] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(BREAK_DURATION);
      setIsFinished(false);
      setShowSkipConfirm(false);
      stopTabTitleFlash();
      return;
    }

    // Play attention chime and start tab flashing & system notification
    playBreakStartSound();
    startTabTitleFlash('👀 LOOK 20 FT AWAY! (20s)');
    showBreakNotification();

    // Rotate eye health tip
    setTipIndex(Math.floor(Math.random() * EYE_TIPS.length));

    // 20-second countdown
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsFinished(true);
          playBreakCompleteSound();
          stopTabTitleFlash();

          // Celebration confetti!
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#10b981', '#34d399', '#f472b6', '#fbbf24', '#60a5fa'],
            });
          } catch (e) {
            console.warn(e);
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      stopTabTitleFlash();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const progressPercent = ((BREAK_DURATION - secondsLeft) / BREAK_DURATION) * 100;
  const treeSpecies = todayStats?.treeSpecies || 'pine';
  const currentStage = todayStats?.treeGrowthStage ?? 0;
  const nextStage = Math.min(4, currentStage + 1);
  const speciesName = SPECIES_PALETTES[treeSpecies]?.name || 'Tree';

  const handleSkipClicked = () => {
    playWarningSound();
    setShowSkipConfirm(true);
  };

  const confirmSkip = () => {
    stopTabTitleFlash();
    onSkipBreak();
  };

  return (
    <div className="break-overlay-container" id="break-overlay-root">
      {/* Dynamic ambient background glow */}
      <div className="ambient-glow" />

      {/* Main Focus Card */}
      <div className="break-card">
        {/* Top Header Tag */}
        <div className="break-badge">
          <Eye className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>20/20/20 RULE ENFORCEMENT</span>
        </div>

        <h1 className="break-title">
          {isFinished ? 'Break Completed! 🌿' : 'Look 20 Feet Away'}
        </h1>

        <p className="break-subtitle">
          {isFinished
            ? 'Your ciliary muscles have relaxed. Ready to resume with crystal clear focus!'
            : 'Fix your gaze on a distant object across the room or out the window.'}
        </p>

        {/* Circular Countdown Progress & Tree Growth */}
        <div className="break-visual-center">
          <div className="break-timer-ring">
            <svg className="progress-ring-svg" width="220" height="220">
              <circle
                className="progress-ring-circle-bg"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="10"
                fill="transparent"
                r="95"
                cx="110"
                cy="110"
              />
              <circle
                className="progress-ring-circle-fg"
                stroke="url(#breakGrad)"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 95}
                strokeDashoffset={2 * Math.PI * 95 * (1 - progressPercent / 100)}
                strokeLinecap="round"
                fill="transparent"
                r="95"
                cx="110"
                cy="110"
              />
              <defs>
                <linearGradient id="breakGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
            </svg>

            {/* Tree or Large Counter in Center */}
            <div className="break-ring-content">
              {isFinished ? (
                <div className="tree-earned-wrapper">
                  <TreeIllustration
                    species={treeSpecies}
                    stage={nextStage}
                    size="md"
                    animate={true}
                  />
                  <div className="growth-sparkle">
                    <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
                  </div>
                </div>
              ) : (
                <div className="countdown-display">
                  <span className="countdown-number">{secondsLeft}</span>
                  <span className="countdown-unit">SECONDS</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clinical Tip Box */}
        <div className="eye-tip-box">
          <div className="tip-header">
            <Wind className="w-4 h-4 text-emerald-400" />
            <span>Optometry Tip</span>
          </div>
          <p className="tip-text">{EYE_TIPS[tipIndex]}</p>
        </div>

        {/* Tree Growth Reward status */}
        <div className="break-reward-info">
          <span>
            🌱 Growing today's <strong>{speciesName}</strong> (Stage {nextStage}/4)
          </span>
          {currentStreak > 0 && (
            <span className="streak-tag">
              🔥 Streak: {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </span>
          )}
        </div>

        {/* Action Button: Disabled until 20s hits 0 */}
        <div className="break-actions">
          {isFinished ? (
            <button
              id="complete-break-btn"
              className="btn btn-primary btn-large btn-glow"
              onClick={() => {
                stopTabTitleFlash();
                onCompleteBreak();
              }}
            >
              <CheckCircle2 className="w-5 h-5" />
              Complete Break & Resume Work (20m)
            </button>
          ) : (
            <div className="waiting-lock-container">
              <button
                disabled
                className="btn btn-disabled btn-large"
                title="Strict enforcement: wait for 20 seconds to elapse"
              >
                <span>Resting Eyes... ({secondsLeft}s remaining)</span>
              </button>
              
              {/* Intentional hard-to-skip button */}
              <button
                id="emergency-skip-btn"
                className="btn-skip-subtle"
                onClick={handleSkipClicked}
              >
                Emergency Skip Break
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal if user tries to skip */}
      {showSkipConfirm && (
        <div className="skip-confirm-modal">
          <div className="skip-confirm-card">
            <div className="warning-icon-wrapper">
              <AlertTriangle className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="skip-modal-title">Break Streak Warning</h3>
            <p className="skip-modal-text">
              The 20/20/20 rule is essential for preventing retinal lattice strain and myopia progression.
            </p>
            {currentStreak > 0 && (
              <div className="streak-loss-warning">
                ⚠️ Skipping this break will <strong>reset your active {currentStreak}-day streak</strong> to 0!
              </div>
            )}
            <div className="skip-modal-buttons">
              <button
                id="keep-resting-btn"
                className="btn btn-primary"
                onClick={() => setShowSkipConfirm(false)}
              >
                Keep Resting ({secondsLeft}s left)
              </button>
              <button
                id="confirm-skip-btn"
                className="btn btn-danger-outline"
                onClick={confirmSkip}
              >
                Skip Anyway (Break Streak)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
