import React, { useRef, useState } from 'react';
import { Layer, Line, Arrow } from 'react-konva';
import { useBoardStore } from '../store/useBoardStore';
import { percentToPx, pxToPercent } from '../utils/normalize';

const DrawingLayer = ({ dimensions }) => {
  const { tool, drawings, addDrawing, deleteDrawing } = useBoardStore();
  const [currentLine, setCurrentLine] = useState(null);
  const isDrawingRef = useRef(false);

  const handleMouseDown = (e) => {
    if (tool !== 'pen' && tool !== 'arrow') return;
    isDrawingRef.current = true;
    const pos = e.target.getStage().getPointerPosition();
    
    const xPct = pxToPercent(pos.x, dimensions.width);
    const yPct = pxToPercent(pos.y, dimensions.height);

    setCurrentLine({
      id: `stroke-${Date.now()}`,
      tool,
      points: [xPct, yPct],
      color: '#fcd34d' // yellow tactical ink
    });
  };

  const handleMouseMove = (e) => {
    if (!isDrawingRef.current || !currentLine) return;

    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    
    const xPct = pxToPercent(point.x, dimensions.width);
    const yPct = pxToPercent(point.y, dimensions.height);

    if (tool === 'pen') {
      setCurrentLine({
        ...currentLine,
        points: currentLine.points.concat([xPct, yPct])
      });
    } else if (tool === 'arrow') {
      // Arrow just needs start and end
      const newPoints = [currentLine.points[0], currentLine.points[1], xPct, yPct];
      setCurrentLine({
        ...currentLine,
        points: newPoints
      });
    }
  };

  const handleMouseUp = () => {
    if (!isDrawingRef.current || !currentLine) return;
    isDrawingRef.current = false;
    
    // Only add if it's an actual line (more than 1 point)
    if (currentLine.points.length > 2) {
      addDrawing(currentLine);
    }
    setCurrentLine(null);
  };

  const handleLineClick = (id) => {
    if (tool === 'eraser') {
      deleteDrawing(id);
    }
  };

  return (
    <Layer
      onMouseDown={handleMouseDown}
      onMousemove={handleMouseMove}
      onMouseup={handleMouseUp}
    >
      {drawings.map((line, i) => {
        // Convert pct points back to px
        const pxPoints = line.points.map((p, idx) => 
          percentToPx(p, idx % 2 === 0 ? dimensions.width : dimensions.height)
        );
        
        if (line.tool === 'arrow') {
          return (
            <Arrow
              key={line.id}
              points={pxPoints}
              stroke={line.color}
              strokeWidth={4}
              fill={line.color}
              pointerLength={10}
              pointerWidth={10}
              onClick={() => handleLineClick(line.id)}
              onTap={() => handleLineClick(line.id)}
              perfectDrawEnabled={false}
              hitStrokeWidth={15} // easier to erase
            />
          );
        }

        return (
          <Line
            key={line.id}
            points={pxPoints}
            stroke={line.color}
            strokeWidth={4}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            onClick={() => handleLineClick(line.id)}
            onTap={() => handleLineClick(line.id)}
            perfectDrawEnabled={false}
            hitStrokeWidth={15} // easier to erase
          />
        );
      })}
      
      {/* Current line being drawn */}
      {currentLine && currentLine.tool === 'pen' && (
        <Line
          points={currentLine.points.map((p, idx) => percentToPx(p, idx % 2 === 0 ? dimensions.width : dimensions.height))}
          stroke={currentLine.color}
          strokeWidth={4}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
        />
      )}
      {currentLine && currentLine.tool === 'arrow' && currentLine.points.length >= 4 && (
        <Arrow
          points={currentLine.points.map((p, idx) => percentToPx(p, idx % 2 === 0 ? dimensions.width : dimensions.height))}
          stroke={currentLine.color}
          strokeWidth={4}
          fill={currentLine.color}
          pointerLength={10}
          pointerWidth={10}
        />
      )}
    </Layer>
  );
};

export default DrawingLayer;
