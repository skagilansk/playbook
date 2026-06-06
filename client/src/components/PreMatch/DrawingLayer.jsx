import { Layer, Arrow, Line, Shape, Circle } from 'react-konva';
import { useState, useRef } from 'react';
import useStore from '../../store/useStore';

export default function DrawingLayer({ stageRef }) {
  const { drawings, activeTool, addDrawing, removeDrawing } = useStore();
  const [preview, setPreview] = useState(null);
  const [curvedPoints, setCurvedPoints] = useState([]);
  const isDrawing = useRef(false);

  const getPos = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    const pos = stage.getPointerPosition();
    return pos ? { x: pos.x, y: pos.y } : null;
  };

  const handleMouseDown = () => {
    if (activeTool === 'select') return;
    const pos = getPos();
    if (!pos) return;

    if (activeTool === 'eraser') {
      // Find closest drawing
      let closestIdx = -1, closestDist = 30;
      drawings.forEach((d, i) => {
        const pts = d.points;
        for (let j = 0; j < pts.length - 1; j += 2) {
          const dx = pts[j] - pos.x, dy = pts[j + 1] - pos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < closestDist) { closestDist = dist; closestIdx = i; }
        }
      });
      if (closestIdx >= 0) removeDrawing(closestIdx);
      return;
    }

    if (activeTool === 'curved') {
      const next = [...curvedPoints, pos.x, pos.y];
      setCurvedPoints(next);
      if (next.length >= 6) {
        addDrawing({ type: 'curved', points: next });
        setCurvedPoints([]);
        setPreview(null);
      }
      return;
    }

    // Arrow or dashed
    isDrawing.current = true;
    setPreview({ type: activeTool, points: [pos.x, pos.y, pos.x, pos.y] });
  };

  const handleMouseMove = () => {
    const pos = getPos();
    if (!pos) return;
    if (activeTool === 'curved' && curvedPoints.length > 0) {
      setPreview({ type: 'curved', points: [...curvedPoints, pos.x, pos.y] });
      return;
    }
    if (!isDrawing.current || !preview) return;
    setPreview({ ...preview, points: [preview.points[0], preview.points[1], pos.x, pos.y] });
  };

  const handleMouseUp = () => {
    if (!isDrawing.current || !preview) return;
    isDrawing.current = false;
    const [x1, y1, x2, y2] = preview.points;
    if (Math.abs(x2 - x1) > 5 || Math.abs(y2 - y1) > 5) {
      addDrawing(preview);
    }
    setPreview(null);
  };

  const renderDrawing = (d, i) => {
    const common = { key: i, strokeWidth: 2, listening: false };
    if (d.type === 'arrow') {
      return <Arrow {...common} points={d.points} stroke="white" pointerLength={12} pointerWidth={8} />;
    }
    if (d.type === 'dashed') {
      return <Arrow {...common} points={d.points} stroke="white" dash={[12, 6]} pointerLength={12} pointerWidth={8} />;
    }
    if (d.type === 'curved' && d.points.length >= 6) {
      return (
        <Shape
          key={i}
          sceneFunc={(ctx, shape) => {
            const p = d.points;
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]);
            ctx.setAttr && false;
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();
            // Arrowhead
            const angle = Math.atan2(p[5] - p[3], p[4] - p[2]);
            const hl = 12;
            ctx.beginPath();
            ctx.moveTo(p[4], p[5]);
            ctx.lineTo(p[4] - hl * Math.cos(angle - 0.4), p[5] - hl * Math.sin(angle - 0.4));
            ctx.moveTo(p[4], p[5]);
            ctx.lineTo(p[4] - hl * Math.cos(angle + 0.4), p[5] - hl * Math.sin(angle + 0.4));
            ctx.stroke();
            ctx.fillStrokeShape(shape);
          }}
          stroke="white"
          strokeWidth={2}
        />
      );
    }
    return null;
  };

  const showInstruction = activeTool === 'curved' && curvedPoints.length > 0 && curvedPoints.length < 6;

  return (
    <Layer
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
    >
      {/* Invisible rect to capture events when drawing */}
      {activeTool !== 'select' && (
        <Shape
          sceneFunc={(ctx, shape) => {
            ctx.beginPath();
            ctx.rect(0, 0, 800, 560);
            ctx.fillStrokeShape(shape);
          }}
          fill="transparent"
        />
      )}
      {drawings.map(renderDrawing)}
      {preview && renderDrawing(preview, 'preview')}
      {showInstruction && curvedPoints.length >= 2 && (
        <Circle x={curvedPoints[0]} y={curvedPoints[1]} radius={4} fill="#6366f1" />
      )}
    </Layer>
  );
}
