/**
 * DangerMap.jsx — Visualizes opponent threat zones
 */
import { Layer, Rect, Circle } from 'react-konva';
import useStore from '../../store/useStore';
import { FIELD, pctToPixel } from '../../lib/pitchUtils';

export default function DangerMap() {
  const opponentPlayers = useStore(s => s.opponentPlayers);
  const showDangerMap = useStore(s => s.showDangerMap);
  
  if (!showDangerMap) return null;

  return (
    <Layer opacity={0.15}>
      {opponentPlayers.map((op, i) => {
        const { px, py } = pctToPixel(op.x, op.y);
        return (
          <Circle
            key={`danger-${i}`}
            x={px}
            y={py}
            radius={80}
            fillRadialGradientStartPoint={{ x: 0, y: 0 }}
            fillRadialGradientStartRadius={0}
            fillRadialGradientEndPoint={{ x: 0, y: 0 }}
            fillRadialGradientEndRadius={80}
            fillRadialGradientColorStops={[0, '#ef4444', 1, 'transparent']}
          />
        );
      })}
    </Layer>
  );
}
