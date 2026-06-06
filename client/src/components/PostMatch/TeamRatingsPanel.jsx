import { ratingColor } from '../../lib/pitchUtils';
import MiniPitch from './MiniPitch';

export default function TeamRatingsPanel({ team, side }) {
  if (!team || !team.players) return null;

  const sorted = [...team.players].sort((a, b) => b.rating - a.rating);
  const bestId = sorted[0]?.name;
  const worstId = sorted[sorted.length - 1]?.name;
  const accentColor = side === 'home' ? (team.color || '#3b82f6') : (team.color || '#ef4444');

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-600 flex items-center gap-2">
        <div className="w-1 h-5 rounded-full" style={{ backgroundColor: accentColor }} />
        <h3 className="text-sm font-bold">{team.name}</h3>
        <span className="text-[10px] text-gray-500 ml-auto">
          Avg: {(team.players.reduce((s, p) => s + p.rating, 0) / team.players.length).toFixed(1)}
        </span>
      </div>

      {/* Mini pitch */}
      <div className="flex justify-center py-3 bg-dark-900/50">
        <MiniPitch players={team.players} teamColor={accentColor} />
      </div>

      {/* Player table */}
      <div className="max-h-[260px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[10px] text-gray-500 uppercase border-b border-dark-600">
              <th className="px-3 py-2 text-left w-8">#</th>
              <th className="px-2 py-2 text-left">Name</th>
              <th className="px-2 py-2 text-left w-10">Pos</th>
              <th className="px-2 py-2 text-center w-10">Min</th>
              <th className="px-2 py-2 text-center w-12">Rating</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => {
              const isBest = p.name === bestId;
              const isWorst = p.name === worstId;
              return (
                <tr key={i}
                  className={`border-b border-dark-600/50 hover:bg-dark-700 transition-all tooltip-container ${
                    isBest ? 'bg-yellow-500/5' : isWorst ? 'bg-red-500/5' : ''
                  }`}
                  style={isBest ? { borderLeft: '3px solid #f59e0b' } : isWorst ? { borderLeft: '3px solid #ef4444' } : {}}
                >
                  <td className="px-3 py-2 font-semibold text-gray-400">{p.number}</td>
                  <td className="px-2 py-2 font-medium text-gray-200">
                    {p.name} {isBest && <span title="Man of the Match" className="ml-1 text-[10px]">🌟</span>}
                  </td>
                  <td className="px-2 py-2 text-gray-400">{p.position}</td>
                  <td className="px-2 py-2 text-center text-gray-500">{p.minutesPlayed || '-'}</td>
                  <td className="px-2 py-2 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ color: ratingColor(p.rating), backgroundColor: ratingColor(p.rating) + '20' }}>
                        {p.rating?.toFixed(1)}
                      </span>
                      {p.rating >= 7.5 ? (
                        <span className="text-[10px]" style={{ color: '#22c55e' }}>↗</span>
                      ) : p.rating <= 5.5 ? (
                        <span className="text-[10px]" style={{ color: '#ef4444' }}>↘</span>
                      ) : (
                        <span className="text-[10px]" style={{ color: '#6b7280' }}>→</span>
                      )}
                    </div>
                  </td>
                  {p.summary && (
                    <span className="tooltip-text" style={{ bottom: 'auto', top: 'calc(100% + 4px)', left: '50%', maxWidth: 200, whiteSpace: 'normal' }}>
                      {p.summary}
                    </span>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
