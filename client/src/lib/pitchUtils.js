// Pitch dimension constants
export const PITCH_W = 800;
export const PITCH_H = 560;
export const MARGIN = 30;

// Playing area
export const FIELD = {
  x: MARGIN,
  y: MARGIN,
  w: PITCH_W - MARGIN * 2,
  h: PITCH_H - MARGIN * 2,
};

// Convert percentage position to pixel
export function pctToPixel(xPct, yPct) {
  return {
    px: FIELD.x + (xPct / 100) * FIELD.w,
    py: FIELD.y + (yPct / 100) * FIELD.h,
  };
}

// Convert pixel position to percentage
export function pixelToPct(px, py) {
  return {
    x: Math.max(0, Math.min(100, ((px - FIELD.x) / FIELD.w) * 100)),
    y: Math.max(0, Math.min(100, ((py - FIELD.y) / FIELD.h) * 100)),
  };
}

// Rating color helper
export function ratingColor(rating) {
  if (rating >= 8) return '#22c55e';
  if (rating >= 6.5) return '#eab308';
  return '#ef4444';
}

// Lerp for playback interpolation
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Position mapping for mini pitch (post-match)
const posYMap = { GK: 88, CB: 72, LB: 72, RB: 72, LWB: 65, RWB: 65, CDM: 58, CM: 50, CAM: 38, LM: 48, RM: 48, LW: 28, RW: 28, CF: 22, ST: 18 };
const posXMap = { GK: 50, CB: 50, LB: 20, RB: 80, LWB: 15, RWB: 85, CDM: 50, CM: 50, CAM: 50, LM: 18, RM: 82, LW: 22, RW: 78, CF: 50, ST: 50 };

// Spread players in same position so they don't overlap
export function getPositionCoords(players) {
  const groups = {};
  players.forEach((p, i) => {
    const pos = p.position || 'CM';
    if (!groups[pos]) groups[pos] = [];
    groups[pos].push(i);
  });
  const coords = [];
  Object.entries(groups).forEach(([pos, indices]) => {
    const baseX = posXMap[pos] || 50;
    const baseY = posYMap[pos] || 50;
    const spread = 18;
    indices.forEach((idx, j) => {
      const offset = (j - (indices.length - 1) / 2) * spread;
      coords[idx] = { x: Math.max(5, Math.min(95, baseX + offset)), y: baseY };
    });
  });
  return coords;
}
