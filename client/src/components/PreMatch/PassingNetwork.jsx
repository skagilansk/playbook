/**
 * PassingNetwork.jsx — Visualizes theoretical passing lanes between players
 */
import { Layer, Line } from 'react-konva';
import useStore from '../../store/useStore';
import { pctToPixel } from '../../lib/pitchUtils';

export default function PassingNetwork() {
  const players = useStore((s) => s.players.filter((p) => !p.isSub));
  const showPassingNetwork = useStore((s) => s.showPassingNetwork);

  if (!showPassingNetwork) return null;

  // Simple Delaunay triangulation or distance-based connections would be ideal,
  // but for a lightweight tactical board, we'll connect players based on proximity.
  const lines = [];
  const maxDistancePct = 35; // Maximum distance in percentage to draw a line

  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const p1 = players[i];
      const p2 = players[j];
      
      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < maxDistancePct) {
        const p1px = pctToPixel(p1.x, p1.y);
        const p2px = pctToPixel(p2.x, p2.y);
        
        // Stroke width and opacity depend on distance
        const strength = 1 - (dist / maxDistancePct);
        
        lines.push(
          <Line
            key={`pass-${p1.id}-${p2.id}`}
            points={[p1px.px, p1px.py, p2px.px, p2px.py]}
            stroke="rgba(99, 102, 241, 0.4)" // Indigo color
            strokeWidth={1 + strength * 3}
            dash={[4, 4]}
          />
        );
      }
    }
  }

  return (
    <Layer>
      {lines}
    </Layer>
  );
}
