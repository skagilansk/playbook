import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Circle, Line } from 'react-konva';
import { useBoardStore } from '../store/useBoardStore';
import { usePlaybackStore } from '../store/usePlaybackStore';
import { useSocket } from '../hooks/useSocket';
import { useThrottle } from '../hooks/useThrottle';
import { percentToPx } from '../utils/normalize';
import { pitchPresets } from '../utils/pitchPresets';
import Player from './Player';
import DrawingLayer from './DrawingLayer';
import CursorOverlay from './CursorOverlay';

const Board = ({ boardId }) => {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const { sport, players, tool } = useBoardStore();
  const isPlaying = usePlaybackStore(state => state.isPlaying);
  const { socket } = useSocket();

  // Resize observer to keep canvas responsive
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const throttleCursor = useThrottle((x, y) => {
    if (socket && boardId) {
      socket.emit('cursor-move', { boardId, x: (x / dimensions.width) * 100, y: (y / dimensions.height) * 100 });
    }
  }, 50);

  const handleMouseMove = (e) => {
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    throttleCursor(point.x, point.y);
  };

  const preset = pitchPresets[sport] || pitchPresets.soccer;

  return (
    <div ref={containerRef} className="board-canvas">
      <Stage 
        width={dimensions.width} 
        height={dimensions.height}
        onMouseMove={handleMouseMove}
        style={{ cursor: tool === 'pen' ? 'crosshair' : tool === 'eraser' ? 'cell' : 'default' }}
      >
        {/* Background Pitch Layer */}
        <Layer>
          <Rect 
            x={0} y={0} 
            width={dimensions.width} height={dimensions.height} 
            fill={preset.backgroundColor} 
          />
          {preset.elements.map((el, i) => {
            const props = {
              key: i,
              ...el,
              x: el.x !== undefined ? percentToPx(el.x, dimensions.width) : undefined,
              y: el.y !== undefined ? percentToPx(el.y, dimensions.height) : undefined,
              width: el.width !== undefined ? percentToPx(el.width, dimensions.width) : undefined,
              height: el.height !== undefined ? percentToPx(el.height, dimensions.height) : undefined,
              radius: el.radius !== undefined ? percentToPx(el.radius, Math.min(dimensions.width, dimensions.height)) : undefined,
              points: el.points ? el.points.map((p, idx) => percentToPx(p, idx % 2 === 0 ? dimensions.width : dimensions.height)) : undefined,
            };
            
            if (el.type === 'rect') return <Rect {...props} />;
            if (el.type === 'circle') return <Circle {...props} />;
            if (el.type === 'line') return <Line {...props} />;
            return null;
          })}
        </Layer>

        {/* Drawings Layer */}
        <DrawingLayer dimensions={dimensions} />

        {/* Players Layer */}
        <Layer>
          {players.map(player => (
            <Player 
              key={player.id} 
              player={player} 
              dimensions={dimensions}
              disabled={isPlaying || tool !== 'select'} 
            />
          ))}
        </Layer>
      </Stage>
      
      {/* HTML Overlay for Cursors (better performance than Konva for fast updates with text) */}
      <CursorOverlay dimensions={dimensions} />
    </div>
  );
};

export default Board;
