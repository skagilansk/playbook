import React from 'react';
import { useBoardStore } from '../store/useBoardStore';
import { percentToPx } from '../utils/normalize';
import { MousePointer2 } from 'lucide-react';

const CursorOverlay = ({ dimensions }) => {
  const cursors = useBoardStore(state => state.cursors);

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
      {Object.entries(cursors).map(([socketId, cursor]) => {
        const px = percentToPx(cursor.x, dimensions.width);
        const py = percentToPx(cursor.y, dimensions.height);

        return (
          <div 
            key={socketId}
            className="absolute transition-all duration-75 ease-linear pointer-events-none"
            style={{ 
              transform: `translate(${px}px, ${py}px)`,
              // Adjust offset so the tip of the cursor is at the exact coordinate
              marginLeft: '-4px', 
              marginTop: '-4px' 
            }}
          >
            <MousePointer2 
              size={16} 
              className="text-yellow-400 drop-shadow-md" 
              fill="#facc15" 
            />
            <div className="bg-yellow-400 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm mt-1 whitespace-nowrap inline-block pointer-events-none">
              {cursor.username}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CursorOverlay;
