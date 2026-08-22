import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Percent,
  CheckCircle2,
  XCircle,
  Clock,
  Flame,
  ShieldAlert,
  Award,
  Calendar,
} from 'lucide-react';
import { SPECIES_PALETTES } from './TreeIllustration';

export default function WeeklyReport({ weeklyData, onRefresh }) {
  const summary = weeklyData?.summary || {
    totalCompleted: 0,
    totalSkipped: 0,
    totalScreenTime: 0,
    complianceRate: 100,
    streakDaysCount: 0,
    currentStreak: 0,
    longestStreak: 0,
  };

  const days = weeklyData?.days || [];

  const maxCompleted = Math.max(1, ...days.map((d) => d.breaksCompleted));

  return (
    <div className="weekly-report-container">
      {/* Header */}
      <div className="report-header-card">
        <div className="report-title-section">
          <div className="badge-report">
            <BarChart3 className="w-5 h-5 text-sky-400" />
            <span>CLINICAL COMPLIANCE REPORT</span>
          </div>
          <h2>7-Day Eye Strain Prevention Summary</h2>
          <p>
            Track your 20/20/20 compliance metrics, screen time exposure, and eye relaxation habits.
          </p>
        </div>

        {/* High Level Key Performance Indicators */}
        <div className="report-kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon-wrap compliance-icon">
              <Percent className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="kpi-data">
              <span className="kpi-value text-emerald-400">{summary.complianceRate}%</span>
              <span className="kpi-label">7-Day Compliance</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap completed-icon">
              <CheckCircle2 className="w-6 h-6 text-teal-400" />
            </div>
            <div className="kpi-data">
              <span className="kpi-value">{summary.totalCompleted}</span>
              <span className="kpi-label">Breaks Completed</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap skipped-icon">
              <XCircle className="w-6 h-6 text-rose-400" />
            </div>
            <div className="kpi-data">
              <span className="kpi-value text-rose-400">{summary.totalSkipped}</span>
              <span className="kpi-label">Breaks Skipped</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap time-icon">
              <Clock className="w-6 h-6 text-sky-400" />
            </div>
            <div className="kpi-data">
              <span className="kpi-value">
                {Math.floor(summary.totalScreenTime / 60)}h {summary.totalScreenTime % 60}m
              </span>
              <span className="kpi-label">Screen Time Tracked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Breakdown Section */}
      <div className="report-grid-section">
        {/* Daily Breakdown Chart */}
        <div className="chart-card">
          <div className="card-heading">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h3>Daily Completed Breaks</h3>
          </div>

          <div className="bar-chart-wrapper">
            {days.map((day) => {
              const heightPercent = Math.max(12, (day.breaksCompleted / maxCompleted) * 100);
              const dayName = new Date(day.date).toLocaleDateString(undefined, {
                weekday: 'short',
              });

              return (
                <div key={day.date} className="bar-column">
                  <div className="bar-value-label font-mono">{day.breaksCompleted}</div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${day.breaksCompleted > 0 ? 'active-fill' : 'empty-fill'}`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <div className="bar-date-label">{dayName}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Health Analysis & Clinical Feedback */}
        <div className="insight-card">
          <div className="card-heading">
            <Award className="w-4 h-4 text-amber-400" />
            <h3>Retinal Health Evaluation</h3>
          </div>

          <div className="insight-body">
            {summary.complianceRate >= 80 ? (
              <div className="evaluation-box success">
                <div className="eval-tag">🌟 EXCELLENT COMPLIANCE</div>
                <p>
                  You are consistently interrupting close-up focus sessions. This significantly minimizes
                  vitreoretinal traction and helps keep your retinal lattice stable.
                </p>
              </div>
            ) : summary.complianceRate >= 50 ? (
              <div className="evaluation-box warning">
                <div className="eval-tag">⚠️ MODERATE EYE STRAIN RISK</div>
                <p>
                  You completed {summary.totalCompleted} breaks but skipped {summary.totalSkipped}. Try to
                  resist dismissing the full-screen prompt to allow your ciliary muscles full 20-second recovery.
                </p>
              </div>
            ) : (
              <div className="evaluation-box danger">
                <div className="eval-tag">🚨 ATTENTION NEEDED</div>
                <p>
                  High screen duration without frequent 20/20/20 breaks increases eye dryness, spasm of
                  accommodation, and retinal fatigue. Commit to completing all breaks tomorrow!
                </p>
              </div>
            )}

            <div className="health-stat-list">
              <div className="health-stat-row">
                <span>Streak Consistency Days:</span>
                <strong className="text-emerald-400">{summary.streakDaysCount} / {days.length} days</strong>
              </div>
              <div className="health-stat-row">
                <span>Longest Consecutive Streak:</span>
                <strong className="text-amber-400">{summary.longestStreak} days</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Table Details */}
      <div className="report-table-card">
        <div className="card-heading">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h3>Daily Log Breakdown</h3>
        </div>

        <div className="table-responsive">
          <table className="daily-log-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Tree Species</th>
                <th>Breaks Completed</th>
                <th>Breaks Skipped</th>
                <th>Compliance</th>
                <th>Screen Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => {
                const specName = SPECIES_PALETTES[d.treeSpecies]?.name || 'Pine';
                return (
                  <tr key={d.date}>
                    <td className="font-semibold">
                      {new Date(d.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        weekday: 'short',
                      })}
                    </td>
                    <td>{specName}</td>
                    <td className="text-emerald-400 font-mono font-bold">
                      {d.breaksCompleted}
                    </td>
                    <td className="text-rose-400 font-mono font-bold">
                      {d.breaksSkipped}
                    </td>
                    <td>
                      <span className={`compliance-tag ${d.dayCompliance >= 80 ? 'high' : d.dayCompliance > 0 ? 'med' : 'none'}`}>
                        {d.dayCompliance}%
                      </span>
                    </td>
                    <td className="font-mono">{d.totalScreenTimeMinutes}m</td>
                    <td>
                      {d.streakDay ? (
                        <span className="status-badge streak-ok">🔥 Clean Streak</span>
                      ) : d.breaksCompleted > 0 ? (
                        <span className="status-badge active-day">Active</span>
                      ) : (
                        <span className="status-badge rest-day">Rest</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
