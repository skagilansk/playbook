/**
 * ScoutPanel.jsx — Live opponent scouting with Perplexity + form display
 */
import { useState } from 'react';
import { gamePlansApi } from '../../lib/api';

const RESULT_COLORS = { W: '#22c55e', D: '#f59e0b', L: '#ef4444' };

function FormPip({ result }) {
  const color = RESULT_COLORS[result] || '#333';
  return (
    <div style={{
      width: 28, height: 28, borderRadius: '50%',
      background: color + '20', border: `2px solid ${color}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 10, fontWeight: 800, color,
    }}>{result}</div>
  );
}

function StatBar({ label, value, max = 3 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 10, color: '#666', width: 130, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: 4, background: '#1a1a1a', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: pct > 60 ? '#22c55e' : pct > 35 ? '#f59e0b' : '#ef4444',
          borderRadius: 4, transition: 'width 0.6s ease',
        }} />
      </div>
      <span style={{ fontSize: 10, color: '#aaa', width: 28, textAlign: 'right' }}>{Number(value).toFixed(1)}</span>
    </div>
  );
}

export default function ScoutPanel({ opponent, competition, ourTeamName, onScoutComplete }) {
  const [isScoutting, setIsScouting] = useState(false);
  const [scoutData,   setScoutData]  = useState(null);
  const [error,       setError]      = useState(null);

  const handleScout = async () => {
    if (!opponent?.trim()) { setError('Enter an opponent name first'); return; }
    setIsScouting(true);
    setError(null);
    try {
      const data = await gamePlansApi.scout({ opponent, competition, ourTeamName });
      setScoutData(data);
      onScoutComplete?.(data);
    } catch (err) {
      setError(err.message || 'Scout failed');
    } finally {
      setIsScouting(false);
    }
  };

  const form = (scoutData?.lastFiveMatches || []).map(m => {
    if (m.result) return m.result.toUpperCase();
    // Try to infer result from score if result not given
    const [h, a] = (m.score || '0-0').split('-').map(Number);
    const isHome = m.home?.toLowerCase().includes(opponent?.toLowerCase() || '');
    if (isHome) return h > a ? 'W' : h < a ? 'L' : 'D';
    return a > h ? 'W' : a < h ? 'L' : 'D';
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Scout button */}
      <button
        onClick={handleScout}
        disabled={isScoutting || !opponent}
        style={{
          width: '100%', padding: '11px 0', borderRadius: 10, border: 'none',
          background: isScoutting || !opponent
            ? '#111'
            : 'linear-gradient(135deg, #f59e0b, #ef4444)',
          color: isScoutting || !opponent ? '#444' : '#000',
          fontSize: 13, fontWeight: 700, cursor: isScoutting || !opponent ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          transition: 'all 0.2s',
        }}
      >
        {isScoutting ? (
          <>
            <span style={{
              width: 14, height: 14, border: '2px solid #333',
              borderTopColor: '#f59e0b', borderRadius: '50%',
              display: 'inline-block', animation: 'spin 0.7s linear infinite',
            }} />
            Fetching live data…
          </>
        ) : (
          <>{opponent ? `🔍 Scout ${opponent}` : '🔍 Enter opponent first'}</>
        )}
      </button>

      {error && (
        <div style={{ fontSize: 11, color: '#ef4444', background: '#ef444410', borderRadius: 8, padding: '8px 12px' }}>
          {error}
        </div>
      )}

      {scoutData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Source badge */}
          <div style={{
            fontSize: 10, color: scoutData.source === 'perplexity-live' ? '#22c55e' : '#f59e0b',
            background: scoutData.source === 'perplexity-live' ? '#22c55e10' : '#f59e0b10',
            border: `1px solid ${scoutData.source === 'perplexity-live' ? '#22c55e30' : '#f59e0b30'}`,
            borderRadius: 6, padding: '4px 10px', fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            {scoutData.source === 'perplexity-live' ? '🌐 Live Perplexity data' : '🤖 AI-generated estimate'}
          </div>

          {/* Formation + Form strip */}
          <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 9, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 3 }}>Formation</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#06b6d4', fontFamily: 'monospace' }}>
                  {scoutData.currentFormation || '?'}
                </div>
              </div>
              {form.length > 0 && (
                <div>
                  <div style={{ fontSize: 9, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, textAlign: 'right' }}>Last {form.length} matches</div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {form.map((r, i) => <FormPip key={i} result={r} />)}
                  </div>
                </div>
              )}
            </div>

            {/* Goal stats */}
            {(scoutData.avgGoalsScored != null || scoutData.avgGoalsConceded != null) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {scoutData.avgGoalsScored != null && <StatBar label="Avg Goals Scored" value={scoutData.avgGoalsScored} />}
                {scoutData.avgGoalsConceded != null && <StatBar label="Avg Goals Conceded" value={scoutData.avgGoalsConceded} />}
              </div>
            )}
          </div>

          {/* Key players */}
          {scoutData.keyPlayers?.length > 0 && (
            <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>⭐ Key Players to Watch</div>
              {scoutData.keyPlayers.map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 6, alignItems: 'center' }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', background: '#ef444420',
                    border: '1px solid #ef444440', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 800, color: '#ef4444', flexShrink: 0,
                  }}>{i + 1}</div>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#ddd' }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: '#555', marginLeft: 8 }}>{p.position}</span>
                    {p.trait && <div style={{ fontSize: 10, color: '#777', marginTop: 2 }}>{p.trait}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Strengths + Weaknesses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {scoutData.strengths?.length > 0 && (
              <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 700, marginBottom: 8 }}>💪 STRENGTHS</div>
                {scoutData.strengths.map((s, i) => (
                  <div key={i} style={{ fontSize: 11, color: '#aaa', marginBottom: 4, display: 'flex', gap: 6 }}>
                    <span style={{ color: '#22c55e' }}>+</span><span>{s}</span>
                  </div>
                ))}
              </div>
            )}
            {scoutData.weaknesses?.length > 0 && (
              <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: 10, color: '#ef4444', fontWeight: 700, marginBottom: 8 }}>🎯 WEAKNESSES</div>
                {scoutData.weaknesses.map((w, i) => (
                  <div key={i} style={{ fontSize: 11, color: '#aaa', marginBottom: 4, display: 'flex', gap: 6 }}>
                    <span style={{ color: '#ef4444' }}>−</span><span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent results */}
          {scoutData.lastFiveMatches?.length > 0 && (
            <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>📅 Recent Results</div>
              {scoutData.lastFiveMatches.slice(0, 5).map((m, i) => {
                const res = form[i];
                const color = RESULT_COLORS[res] || '#444';
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: 4, fontSize: 9, fontWeight: 800,
                      background: color + '20', color, border: `1px solid ${color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>{res}</div>
                    <span style={{ fontSize: 11, color: '#888', flex: 1 }}>{m.home} <strong style={{ color: '#ddd' }}>{m.score}</strong> {m.away}</span>
                    {m.competition && <span style={{ fontSize: 9, color: '#444' }}>{m.competition}</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* H2H */}
          {scoutData.headToHead?.length > 0 && (
            <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>⚔️ Head-to-Head</div>
              {scoutData.headToHead.slice(0, 3).map((m, i) => (
                <div key={i} style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>
                  {m.home} <strong style={{ color: '#ddd' }}>{m.score}</strong> {m.away}
                  {m.date && <span style={{ color: '#444', marginLeft: 8 }}>{m.date}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
