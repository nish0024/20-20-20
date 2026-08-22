import React from 'react';
import {
  Timer,
  Trees,
  BarChart3,
  Flame,
  Volume2,
  Eye,
  Activity,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { unlockAudio, playBreakStartSound } from '../utils/audio';

export default function Header({
  activeTab,
  setActiveTab,
  currentStreak = 0,
  serverConnected = true,
  onTestSound,
}) {
  return (
    <header className="app-header">
      <div className="header-inner">
        {/* Brand / Logo */}
        <div className="header-brand" onClick={() => setActiveTab('timer')}>
          <div className="logo-icon-wrap">
            <Eye className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="brand-text">
            <span className="brand-title">20 / 20 / 20</span>
            <span className="brand-subtitle">Eye Health & Focus</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="header-nav">
          <button
            id="nav-timer-tab"
            className={`nav-tab ${activeTab === 'timer' ? 'active' : ''}`}
            onClick={() => setActiveTab('timer')}
          >
            <Timer className="w-4 h-4" />
            <span>Timer</span>
          </button>

          <button
            id="nav-forest-tab"
            className={`nav-tab ${activeTab === 'forest' ? 'active' : ''}`}
            onClick={() => setActiveTab('forest')}
          >
            <Trees className="w-4 h-4" />
            <span>Garden & Forest</span>
          </button>

          <button
            id="nav-report-tab"
            className={`nav-tab ${activeTab === 'report' ? 'active' : ''}`}
            onClick={() => setActiveTab('report')}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Weekly Report</span>
          </button>
        </nav>

        {/* Right Tools: Streak Tag, Sound Check & Server Status */}
        <div className="header-actions">
          {currentStreak > 0 && (
            <div className="streak-badge-header">
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
              <span>{currentStreak}d</span>
            </div>
          )}

          <button
            id="sound-test-btn"
            className="btn btn-icon btn-ghost"
            onClick={() => {
              unlockAudio();
              playBreakStartSound();
            }}
            title="Test break chime sound"
          >
            <Volume2 className="w-4 h-4 text-emerald-400" />
          </button>

          <div
            className={`server-status-pill ${serverConnected ? 'connected' : 'disconnected'}`}
            title={serverConnected ? 'Connected to MongoDB Backend' : 'Backend offline - Local caching active'}
          >
            {serverConnected ? (
              <>
                <span className="status-dot green" />
                <span className="status-label">MongoDB Live</span>
              </>
            ) : (
              <>
                <span className="status-dot red" />
                <span className="status-label">Offline</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
