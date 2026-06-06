import React from 'react';
import { useBoardStore } from '../store/useBoardStore';
import { MousePointer2, Pen, ArrowUpRight, Eraser, Undo2 } from 'lucide-react';

const Toolbar = () => {
  const { tool, setTool, drawings, deleteDrawing } = useBoardStore();

  const handleUndo = () => {
    if (drawings.length > 0) deleteDrawing(drawings[drawings.length - 1].id);
  };

  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select (S)' },
    { id: 'pen',    icon: Pen,           label: 'Draw (D)' },
    { id: 'arrow',  icon: ArrowUpRight,  label: 'Arrow (A)' },
    { id: 'eraser', icon: Eraser,        label: 'Eraser (E)' },
  ];

  return (
    <div className="fm-toolbar">
      {tools.map(t => (
        <button
          key={t.id}
          id={`tool-${t.id}`}
          onClick={() => setTool(t.id)}
          title={t.label}
          className={`fm-tool-btn ${tool === t.id ? 'fm-tool-btn--active' : ''}`}
        >
          <t.icon size={17} />
        </button>
      ))}

      <div className="fm-tool-sep" />

      <button
        id="tool-undo"
        onClick={handleUndo}
        disabled={drawings.length === 0}
        title="Undo (Ctrl+Z)"
        className="fm-tool-btn"
        style={{ opacity: drawings.length === 0 ? 0.3 : 1 }}
      >
        <Undo2 size={17} />
      </button>
    </div>
  );
};

export default Toolbar;
