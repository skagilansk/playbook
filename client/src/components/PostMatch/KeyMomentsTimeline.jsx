import { useState } from 'react';

const typeColors = { goal: '#22c55e', card: '#eab308', chance: '#3b82f6', sub: '#6b7280' };
const typeIcons = { goal: '⚽', card: '🟨', chance: '💥', sub: '🔄' };

export default function KeyMomentsTimeline({ moments }) {
  const [expanded, setExpanded] = useState(null);

  if (!moments || !moments.length) return null;

  const maxMin = Math.max(...moments.map((m) => m.minute || 0), 90);

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-600 p-4">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Key Moments</h3>

      {/* Timeline bar */}
      <div className="relative h-8 bg-dark-700 rounded-full mx-4">
        {/* Minute markers */}
        {[0, 15, 30, 45, 60, 75, 90].map((m) => (
          <div key={m} className="absolute top-full mt-1 text-[8px] text-gray-600 -translate-x-1/2"
            style={{ left: `${(m / maxMin) * 100}%` }}>{m}'</div>
        ))}

        {/* Moment dots */}
        {moments.map((m, i) => {
          const left = ((m.minute || 0) / maxMin) * 100;
          const color = typeColors[m.type] || '#6b7280';
          return (
            <div key={i}>
              <button
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full
                           flex items-center justify-center text-[10px] transition-all
                           hover:scale-125 hover:z-10 border-2"
                style={{ left: `${left}%`, backgroundColor: color + '30', borderColor: color }}
                onClick={() => setExpanded(expanded === i ? null : i)}
                title={`${m.minute}' - ${m.description}`}
              >
                <span className="text-[8px]">{typeIcons[m.type] || '•'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-6 justify-center">
        {Object.entries(typeColors).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] text-gray-500 capitalize">{type}</span>
          </div>
        ))}
      </div>

      {/* Expanded detail card */}
      {expanded !== null && moments[expanded] && (
        <div className="mt-3 p-3 bg-dark-700 rounded-lg border border-dark-600 text-xs">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm">{typeIcons[moments[expanded].type]}</span>
            <span className="font-bold text-white">{moments[expanded].minute}'</span>
            {moments[expanded].team && (
              <span className="text-gray-400">— {moments[expanded].team}</span>
            )}
          </div>
          <p className="text-gray-300">{moments[expanded].description}</p>
        </div>
      )}
    </div>
  );
}
