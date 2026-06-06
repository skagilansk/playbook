import React from 'react';
import { useBoardStore } from '../store/useBoardStore';

const getRatingColor = (r) => {
  if (r >= 7.5) return '#3fb950';
  if (r >= 7.0) return '#58c96a';
  if (r >= 6.5) return '#d29922';
  return '#f85149';
};

const HOME_TEAM = { name: 'Manchester City', short: 'MCI', formation: '4 · 3 · 3', color: '#ef4444' };
const AWAY_TEAM = { name: 'Brighton & HA',   short: 'BHA', formation: '4 · 4 · 2', color: '#3b82f6' };

const FormationPanel = ({ team, side }) => {
  const players = useBoardStore(state => state.players.filter(p => p.team === team));
  const meta = side === 'home' ? HOME_TEAM : AWAY_TEAM;

  // Home: show attackers at top (11→1), Away: show GK at top (1→11)
  const sorted = side === 'home'
    ? [...players].sort((a, b) => parseInt(b.label) - parseInt(a.label))
    : [...players].sort((a, b) => parseInt(a.label) - parseInt(b.label));

  return (
    <aside className={`fp fp--${side}`}>
      {/* Panel header */}
      <div className="fp-header">
        <div className="fp-badge" style={{ borderColor: meta.color, color: meta.color }}>
          {meta.short}
        </div>
        <div className="fp-meta">
          <div className="fp-teamname">{meta.name}</div>
          <div className="fp-formation">{meta.formation}</div>
        </div>
      </div>

      <div className="fp-divider" />

      {/* Direction label */}
      <div className="fp-dir-label">
        {side === 'home' ? '← Attacking' : 'Attacking →'}
      </div>

      {/* Player cards */}
      <div className="fp-list">
        {sorted.map(player => (
          <div
            key={player.id}
            className={`pc ${player.lockedBy ? 'pc--locked' : ''}`}
          >
            {/* Jersey number */}
            <div className="pc-num" style={{ color: meta.color }}>
              {player.label}
            </div>

            {/* Name + position */}
            <div className="pc-info">
              <span className="pc-name">{player.name}</span>
              <span className="pc-pos">{player.position}</span>
            </div>

            {/* Rating badge */}
            <div
              className="pc-rating"
              style={{ background: getRatingColor(player.rating) }}
            >
              {player.rating.toFixed(1)}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default FormationPanel;
