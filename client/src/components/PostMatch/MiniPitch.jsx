import { ratingColor, getPositionCoords } from '../../lib/pitchUtils';

import useStore from '../../store/useStore';

const W = 200, H = 280;
const MX = 10, MY = 10;
const FW = W - MX * 2, FH = H - MY * 2;

export default function MiniPitch({ players, teamColor }) {
  const pitchTheme = useStore((s) => s.pitchTheme);
  
  if (!players || !players.length) return null;

  const coords = getPositionCoords(players);

  // Theme configuration
  const THEME_COLORS = {
    classic: { a: '#1a6b2f', b: '#1d7a35', outer: '#0f1a12', line: 'rgba(255,255,255,0.3)' },
    dark: { a: '#1c1c1c', b: '#151515', outer: '#0d0d0d', line: 'rgba(255,255,255,0.15)' },
    blueprint: { a: '#0f172a', b: '#1e293b', outer: '#020617', line: 'rgba(56,189,248,0.5)' }
  };
  const colors = THEME_COLORS[pitchTheme] || THEME_COLORS.classic;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {/* Grass */}
      <rect x={0} y={0} width={W} height={H} fill={colors.outer} rx="8" />
      <rect x={MX} y={MY} width={FW} height={FH} fill={colors.a} rx="4" />

      {/* Markings */}
      <rect x={MX} y={MY} width={FW} height={FH} fill="none" stroke={colors.line} strokeWidth="1" rx="4" />
      {/* Halfway */}
      <line x1={MX} y1={MY + FH / 2} x2={MX + FW} y2={MY + FH / 2} stroke={colors.line} strokeWidth="1" />
      {/* Center circle */}
      <circle cx={MX + FW / 2} cy={MY + FH / 2} r={FH * 0.08} fill="none" stroke={colors.line} strokeWidth="1" />
      {/* Penalty areas */}
      <rect x={MX + FW * 0.25} y={MY} width={FW * 0.5} height={FH * 0.12} fill="none" stroke={colors.line} strokeWidth="1" />
      <rect x={MX + FW * 0.25} y={MY + FH - FH * 0.12} width={FW * 0.5} height={FH * 0.12} fill="none" stroke={colors.line} strokeWidth="1" />

      {/* Players */}
      {players.map((p, i) => {
        const c = coords[i];
        if (!c) return null;
        const px = MX + (c.x / 100) * FW;
        const py = MY + (c.y / 100) * FH;
        const color = ratingColor(p.rating);
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={12} fill={color} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
            <text x={px} y={py + 1} textAnchor="middle" dominantBaseline="middle"
              fill="white" fontSize="8" fontWeight="700" fontFamily="Inter">
              {p.rating?.toFixed(1)}
            </text>
            <text x={px} y={py + 20} textAnchor="middle"
              fill="rgba(255,255,255,0.7)" fontSize="6" fontFamily="Inter">
              {p.name?.split(' ').pop()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
