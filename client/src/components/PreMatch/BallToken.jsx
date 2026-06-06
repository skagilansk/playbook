/**
 * BallToken.jsx — Interactive football on the pitch
 */
import { Group, Circle, Arc } from 'react-konva';
import { useRef } from 'react';
import useStore from '../../store/useStore';
import { pctToPixel, pixelToPct } from '../../lib/pitchUtils';

const BALL_R = 10;

export default function BallToken() {
  const { ball, updateBall, activeTool } = useStore();
  const { px, py } = pctToPixel(ball.x, ball.y);
  const isDraggable = activeTool === 'select';

  const handleDragEnd = (e) => {
    const pos = pixelToPct(e.target.x(), e.target.y());
    updateBall({ x: pos.x, y: pos.y });
  };

  return (
    <Group
      x={px}
      y={py}
      draggable={isDraggable}
      onDragEnd={handleDragEnd}
    >
      {/* Outer shadow */}
      <Circle radius={BALL_R + 2} fill="rgba(0,0,0,0.2)" />
      
      {/* Main ball body */}
      <Circle 
        radius={BALL_R} 
        fill="white" 
        stroke="#333" 
        strokeWidth={1}
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={0.3}
      />

      {/* Hexagonal pattern (simplified) */}
      <Circle radius={BALL_R * 0.4} fill="#333" />
      <Arc 
        x={0} y={0} 
        innerRadius={BALL_R * 0.7} 
        outerRadius={BALL_R} 
        angle={60} 
        fill="#333" 
        rotation={0} 
      />
      <Arc 
        x={0} y={0} 
        innerRadius={BALL_R * 0.7} 
        outerRadius={BALL_R} 
        angle={60} 
        fill="#333" 
        rotation={120} 
      />
      <Arc 
        x={0} y={0} 
        innerRadius={BALL_R * 0.7} 
        outerRadius={BALL_R} 
        angle={60} 
        fill="#333" 
        rotation={240} 
      />
    </Group>
  );
}
