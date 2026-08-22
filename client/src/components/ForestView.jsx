import React, { useState, useEffect } from 'react';
import {
  Trees,
  Flame,
  Trophy,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Sparkles,
  RefreshCw,
  Layers,
} from 'lucide-react';
import TreeIllustration, { SPECIES_PALETTES } from './TreeIllustration';

export default function ForestView({
  forestData = [],
  userStreak,
  onRefresh,
  onSeedDemoData,
}) {
  const [selectedDay, setSelectedDay] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'catalog'

  const currentStreak = userStreak?.currentStreak || 0;
  const longestStreak = userStreak?.longestStreak || 0;
  const totalBreaks = userStreak?.totalBreaksCompletedAllTime || 0;

  // Set default selected day to today or last day in forestData
  useEffect(() => {
    if (forestData.length > 0 && !selectedDay) {
      setSelectedDay(forestData[forestData.length - 1]);
    }
  }, [forestData]);

  const allSpeciesKeys = Object.keys(SPECIES_PALETTES);

  // Group forest items or prepare calendar dates
  return (
    <div className="forest-view-container">
      {/* Top Banner / Trophies */}
      <div className="forest-header-card">
        <div className="forest-title-section">
          <div className="badge-garden">
            <Trees className="w-5 h-5 text-emerald-400" />
            <span>MY EYE BREAK SANCTUARY</span>
          </div>
          <h2>Forest & Consistency Garden</h2>
          <p>
            Every consistent day with all 20/20/20 breaks taken plants a tree in your garden.
            Grow your streak to nourish rare species!
          </p>
        </div>

        {/* Big Stats Row */}
        <div className="forest-stats-strip">
          <div className="stat-box">
            <div className="stat-icon-wrap flame-wrap">
              <Flame className="w-6 h-6 text-amber-400 fill-amber-400" />
            </div>
            <div className="stat-details">
              <span className="stat-num">{currentStreak}</span>
              <span className="stat-lbl">Active Streak (Days)</span>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrap trophy-wrap">
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="stat-details">
              <span className="stat-num">{longestStreak}</span>
              <span className="stat-lbl">Best Streak Record</span>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrap tree-wrap">
              <Trees className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="stat-details">
              <span className="stat-num">{forestData.filter((d) => d.breaksCompleted > 0).length}</span>
              <span className="stat-lbl">Trees Planted</span>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrap check-wrap">
              <CheckCircle className="w-6 h-6 text-sky-400" />
            </div>
            <div className="stat-details">
              <span className="stat-num">{totalBreaks}</span>
              <span className="stat-lbl">Total 20s Breaks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Mode Switcher */}
      <div className="forest-nav-row">
        <div className="mode-tabs">
          <button
            className={`mode-tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <Calendar className="w-4 h-4" />
            <span>Garden Timeline Grid</span>
          </button>
          <button
            className={`mode-tab-btn ${viewMode === 'catalog' ? 'active' : ''}`}
            onClick={() => setViewMode('catalog')}
          >
            <Sparkles className="w-4 h-4" />
            <span>Botanical Species Catalog</span>
          </button>
        </div>

        <div className="action-buttons">
          <button
            className="btn btn-sm btn-secondary"
            onClick={onRefresh}
            title="Refresh database records"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            className="btn btn-sm btn-outline-emerald"
            onClick={onSeedDemoData}
            title="Populates sample historical streak & multi-day tree data"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Seed 14-Day Demo Data</span>
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="forest-grid-layout">
          {/* Main Calendar Grid */}
          <div className="garden-grid-container">
            {forestData.length === 0 ? (
              <div className="empty-forest-card">
                <Trees className="w-16 h-16 text-emerald-600 opacity-60" />
                <h3>Your garden is ready to grow!</h3>
                <p>Complete your first 20-minute focus session and 20-second eye break to sprout a tree.</p>
                <button
                  className="btn btn-primary btn-sm mt-3"
                  onClick={onSeedDemoData}
                >
                  Load 14-Day Sample Garden
                </button>
              </div>
            ) : (
              <div className="garden-cells-grid">
                {forestData.map((day) => {
                  const isSelected = selectedDay?.date === day.date;
                  const hasTree = day.breaksCompleted > 0;
                  const species = day.treeSpecies || 'pine';
                  const stage = day.treeGrowthStage ?? 0;

                  return (
                    <div
                      key={day.date}
                      className={`garden-day-card ${isSelected ? 'selected-card' : ''} ${
                        day.streakDay ? 'streak-day' : ''
                      }`}
                      onClick={() => setSelectedDay(day)}
                    >
                      <div className="day-date-label">
                        {new Date(day.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>

                      <div className="day-tree-render">
                        <TreeIllustration
                          species={species}
                          stage={stage}
                          size="sm"
                          animate={false}
                        />
                      </div>

                      <div className="day-meta">
                        {day.breaksCompleted > 0 ? (
                          <span className="breaks-badge completed">
                            {day.breaksCompleted} {day.breaksCompleted === 1 ? 'break' : 'breaks'}
                          </span>
                        ) : (
                          <span className="breaks-badge empty">Rest Day</span>
                        )}
                        {day.breaksSkipped > 0 && (
                          <span className="breaks-badge skipped" title="Break skipped">
                            {day.breaksSkipped} skip
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Day Inspector Sidebar */}
          {selectedDay && (
            <div className="day-inspector-card">
              <div className="inspector-header">
                <h3>
                  {new Date(selectedDay.date).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </h3>
                {selectedDay.streakDay && (
                  <span className="badge-streak-clean">
                    <Flame className="w-3.5 h-3.5" /> Clean Streak Day
                  </span>
                )}
              </div>

              <div className="inspector-tree-preview">
                <TreeIllustration
                  species={selectedDay.treeSpecies || 'pine'}
                  stage={selectedDay.treeGrowthStage ?? 0}
                  size="lg"
                  animate={true}
                />
              </div>

              <div className="inspector-species-title">
                <h4>{SPECIES_PALETTES[selectedDay.treeSpecies]?.name || 'Evergreen Tree'}</h4>
                <span className="inspector-stage-tag">
                  Growth Stage: {selectedDay.treeGrowthStage ?? 0}/4
                </span>
              </div>

              <div className="inspector-metrics-list">
                <div className="inspector-metric-row">
                  <span className="metric-name">
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> Completed Breaks:
                  </span>
                  <span className="metric-value font-mono font-bold text-emerald-400">
                    {selectedDay.breaksCompleted}
                  </span>
                </div>

                <div className="inspector-metric-row">
                  <span className="metric-name">
                    <XCircle className="w-4 h-4 text-rose-400" /> Skipped Breaks:
                  </span>
                  <span className="metric-value font-mono font-bold text-rose-400">
                    {selectedDay.breaksSkipped}
                  </span>
                </div>

                <div className="inspector-metric-row">
                  <span className="metric-name">
                    <Clock className="w-4 h-4 text-sky-400" /> Total Screen Time:
                  </span>
                  <span className="metric-value font-mono">
                    {selectedDay.totalScreenTimeMinutes} mins
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Botanical Species Catalog View */
        <div className="species-catalog-grid">
          {allSpeciesKeys.map((key) => {
            const spec = SPECIES_PALETTES[key];
            return (
              <div key={key} className="catalog-species-card">
                <div className="species-preview">
                  <TreeIllustration species={key} stage={4} size="md" animate={true} />
                </div>
                <div className="species-info">
                  <h4>{spec.name}</h4>
                  <div className="species-palette-dots">
                    <span style={{ background: spec.primary }} />
                    <span style={{ background: spec.secondary }} />
                    <span style={{ background: spec.highlight }} />
                    {spec.flower && <span style={{ background: spec.flower }} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
