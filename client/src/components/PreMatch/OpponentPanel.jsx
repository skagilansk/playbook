import { useState } from 'react';
import useStore    from '../../store/useStore';
import useAuthStore from '../../store/useAuthStore';
import { loadTeamSquad, loadRecentMatches } from '../../lib/gemini';
import { squadsApi } from '../../lib/api';
import { ratingColor } from '../../lib/pitchUtils';
import MiniPitch from '../PostMatch/MiniPitch';

// ─── Rating Badge ──────────────────────────────────────────────────────────────
function RatingBadge({ rating }) {
  if (rating == null) return null;
  const color = ratingColor(rating);
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, padding: '2px 5px',
      borderRadius: 4, color, background: color + '20',
      lineHeight: 1, flexShrink: 0,
    }}>
      {Number(rating).toFixed(1)}
    </span>
  );
}

// ─── Player Row ────────────────────────────────────────────────────────────────
function PlayerRow({ player, muted, onEdit, onUpdate, swapModeSubId, onStartSwap, onConfirmSwap }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(player.name);
  const [dragOver, setDragOver] = useState(false);

  const handleNameSubmit = () => {
    setEditing(false);
    if (name.trim() && name !== player.name) {
      onUpdate(player.id, { name: name.trim() });
    } else {
      setName(player.name);
    }
  };

  const isSwapPending = swapModeSubId !== null;
  const isThisSub = player.isSub && player.id === swapModeSubId;

  const handleClick = () => {
    if (editing) return;
    if (player.isSub) {
      if (isThisSub) {
        onStartSwap(null); // cancel
      } else {
        onStartSwap(player.id);
      }
    } else {
      if (isSwapPending) {
        onConfirmSwap(player.id, swapModeSubId);
      } else {
        onEdit();
      }
    }
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ id: player.id, isSub: player.isSub }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (!data || data.id === player.id) return;

      // Swapping is only between starter and sub
      if (data.isSub !== player.isSub) {
        if (data.isSub) {
          // dragged is sub, target is starter
          onConfirmSwap(player.id, data.id);
        } else {
          // dragged is starter, target is sub
          onConfirmSwap(data.id, player.id);
        }
      }
    } catch (err) {
      console.error('Drop error:', err);
    }
  };

  const bgClass = isThisSub
    ? 'bg-yellow-500/10 border border-yellow-500/30'
    : isSwapPending && !player.isSub
    ? 'hover:bg-green-500/10 hover:border hover:border-green-500/30 border border-transparent'
    : 'hover:bg-dark-700 border border-transparent';

  const dragOverClass = dragOver
    ? 'border-dashed border-green-500 bg-green-500/20 scale-[1.03] shadow-md z-10'
    : '';

  return (
    <div
      className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all duration-200 select-none ${muted && !isThisSub ? 'opacity-60' : ''} ${bgClass} ${dragOverClass}`}
      onClick={handleClick}
      draggable={!editing}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      title={player.isSub ? (isThisSub ? 'Drag or click a starter to swap' : 'Drag this player onto a starter to swap, or click') : (isSwapPending ? 'Click to swap with selected sub' : 'Drag onto a bench player to swap, or click to edit player details')}
    >
      <span className="text-gray-600 text-xs select-none hover:text-white transition-colors">⠿</span>

      {/* Jersey Number */}
      <span className="text-[10px] font-extrabold text-white bg-dark-600 w-5 h-5 rounded flex items-center justify-center border border-dark-500 flex-shrink-0">
        {player.number}
      </span>

      {/* Name Input / Display */}
      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleNameSubmit}
          onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
          className="flex-1 bg-dark-900 text-white border border-dark-600 rounded px-1 text-xs outline-none"
        />
      ) : (
        <span 
          onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); }}
          className="flex-1 text-xs font-semibold text-gray-200 truncate select-none"
        >
          {player.name}
        </span>
      )}

      {/* Position badge */}
      <span className="text-[10px] font-semibold text-gray-400 bg-dark-700 px-1.5 py-0.5 rounded flex-shrink-0">
        {player.position}
      </span>

      {/* Form rating */}
      <RatingBadge rating={player.recentRating} />

      {/* Swap indicator */}
      {isThisSub && <span style={{ fontSize: 12 }}>🔄</span>}
      {isSwapPending && !player.isSub && <span style={{ fontSize: 12, color: '#22c55e' }}>↑</span>}
    </div>
  );
}

// ─── Recent Matches Strip ──────────────────────────────────────────────────────
function RecentMatchesStrip({ matches, loading }) {
  if (loading) return (
    <div style={{ padding: '8px 12px', borderTop: '1px solid #1a1a1a' }}>
      <div className="skeleton h-4 w-3/4 mb-1" />
      <div className="skeleton h-4 w-2/3" />
    </div>
  );
  if (!matches || matches.length === 0) return null;

  return (
    <div style={{ padding: '8px 12px', borderTop: '1px solid #1a1a1a' }}>
      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-semibold mb-2">Recent Results</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {matches.map((m, i) => {
          const resultColor = m.result === 'W' ? '#22c55e' : m.result === 'D' ? '#eab308' : '#ef4444';
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                fontSize: 9, fontWeight: 800, width: 16, height: 16,
                borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: resultColor + '20', color: resultColor, flexShrink: 0,
                textAlign: 'center', lineHeight: '16px'
              }}>{m.result}</span>
              <span style={{ fontSize: 10, color: '#999', flex: 1, truncate: true, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {m.home} <span style={{ color: '#ddd', fontWeight: 700 }}>{m.score}</span> {m.away}
              </span>
              <span style={{ fontSize: 9, color: '#555', flexShrink: 0 }}>{m.date?.split(' ').slice(0, 2).join(' ')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function OpponentPanel() {
  const {
    opponentPlayers, opponentName, setOpponentName,
    updateOpponentPlayer, openRoleModal, resetOpponentPositions,
    loadOpponentSquadFromAI, swapOpponentPlayers, opponentFormation,
    loadingOpponent, opponentError, setLoadingOpponent, setOpponentError,
    opponentSquadSource,
    opponentSwapModeSubId, setOpponentSwapMode, clearOpponentSwapMode,
    opponentRecentMatches, loadingOpponentMatches, setOpponentRecentMatches, setLoadingOpponentMatches
  } = useStore();
  const { user } = useAuthStore();

  const [teamInput, setTeamInput]     = useState(opponentName || '');
  const [saving, setSaving]           = useState(false);
  const [saveMsg, setSaveMsg]         = useState('');
  const [savedSquads, setSavedSquads] = useState([]);
  const [showSaved, setShowSaved]     = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const starters = opponentPlayers.filter((p) => !p.isSub);
  const subs = opponentPlayers.filter((p) => p.isSub);

  const handleLoadTeam = async () => {
    if (!teamInput.trim()) return;
    setOpponentName(teamInput.trim());
    setLoadingOpponent(true);
    setLoadingOpponentMatches(true);
    setOpponentError(null);

    try {
      const [squadData, matchData] = await Promise.allSettled([
        loadTeamSquad(teamInput.trim()),
        loadRecentMatches(teamInput.trim()),
      ]);

      if (squadData.status === 'fulfilled') {
        const { starters: s, subs: b, formation, source } = squadData.value;
        loadOpponentSquadFromAI(s || [], b || [], formation || '4-3-3', source);
      } else {
        setOpponentError(squadData.reason?.message || 'Could not load squad');
      }

      if (matchData.status === 'fulfilled') {
        setOpponentRecentMatches(Array.isArray(matchData.value) ? matchData.value : []);
      }
    } finally {
      setLoadingOpponent(false);
      setLoadingOpponentMatches(false);
    }
  };

  const handleSwapConfirm = (starterId, subId) => {
    swapOpponentPlayers(starterId, subId);
    clearOpponentSwapMode();
  };

  const handleSaveSquad = async () => {
    if (!user) { setSaveMsg('Sign in to save squads'); setTimeout(() => setSaveMsg(''), 3000); return; }
    setSaving(true); setSaveMsg('');
    try {
      const payload = {
        name:      `[Opponent] ${opponentName || teamInput || 'Opponent Squad'}`,
        formation: opponentFormation || '4-3-3',
        players:   opponentPlayers.map((p) => ({
          number: p.number, name: p.name, position: p.position,
          role: p.role, roleNote: p.roleNote,
          isSub: p.isSub, x: p.x, y: p.y, recentRating: p.recentRating,
        })),
      };
      const result = await squadsApi.create(payload);
      if (result) {
        setSaveMsg('✓ Squad saved!');
      } else {
        setSaveMsg('DB offline — squad not saved');
      }
    } catch (err) {
      setSaveMsg(err.message || 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  const handleOpenSaved = async () => {
    if (!user) { setSaveMsg('Sign in to load saved squads'); setTimeout(() => setSaveMsg(''), 3000); return; }
    setShowSaved(true);
    setLoadingList(true);
    try {
      const list = await squadsApi.list();
      setSavedSquads(list || []);
    } catch {
      setSavedSquads([]);
    } finally {
      setLoadingList(false);
    }
  };

  const handleLoadSaved = async (squadId) => {
    try {
      const data = await squadsApi.get(squadId);
      if (!data) return;
      const starters = (data.players || []).filter((p) => !p.isSub);
      const subs     = (data.players || []).filter((p) =>  p.isSub);
      const mapP = (p) => ({
        ...p,
        isSub: p.isSub ?? false,
        x: p.x ?? 50,
        y: p.y ?? 50,
        roleNote: p.roleNote ?? null,
        recentRating: p.recentRating ?? null,
      });
      loadOpponentSquadFromAI(starters.map(mapP), subs.map(mapP), data.formation);
      const displaySquadName = data.name.startsWith('[Opponent] ') ? data.name.replace('[Opponent] ', '') : data.name;
      setOpponentName(displaySquadName);
      setTeamInput(displaySquadName);
      setShowSaved(false);
    } catch (err) {
      setSaveMsg(err.message || 'Load failed');
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  return (
    <div
      className="bg-dark-800 border-l border-dark-600 flex flex-col shrink-0 overflow-hidden"
      style={{ width: 280, position: 'relative' }}
    >
      {/* Header */}
      <div style={{ padding: '10px 12px 8px', borderBottom: '1px solid #1a1a1a' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <h2 className="text-sm font-bold text-white tracking-wide">Opponent Squad</h2>
          {opponentSquadSource === 'database' && (
            <span 
              className="fade-in-badge"
              style={{
                fontSize: 9, fontWeight: 700, color: '#10b981',
                background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)',
                padding: '2px 6px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 3,
                boxShadow: '0 0 10px rgba(16, 185, 129, 0.2)', animation: 'pulse-green 2s infinite'
              }}
              title="Roster loaded from verified live sports database"
            >
              🟢 Verified DB
            </span>
          )}
          {opponentSquadSource === 'ai' && (
            <span 
              className="fade-in-badge"
              style={{
                fontSize: 9, fontWeight: 700, color: '#8b5cf6',
                background: 'rgba(139, 92, 246, 0.12)', border: '1px solid rgba(139, 92, 246, 0.3)',
                padding: '2px 6px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 3,
                boxShadow: '0 0 10px rgba(139, 92, 246, 0.2)', animation: 'pulse-purple 2s infinite'
              }}
              title="Roster generated by AI model"
            >
              ✨ AI-Generated
            </span>
          )}
        </div>

        {/* Team loader */}
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={teamInput}
            onChange={(e) => setTeamInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLoadTeam()}
            placeholder="e.g. Brighton"
            style={{
              flex: 1, background: '#111', color: '#fff', fontSize: 11,
              padding: '6px 10px', borderRadius: 8,
              border: '1px solid #222', outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = '#222'}
          />
          <button
            onClick={handleLoadTeam}
            disabled={loadingOpponent}
            style={{
              padding: '6px 10px', borderRadius: 8, border: 'none',
              background: loadingOpponent ? '#222' : 'var(--accent)',
              color: '#fff', fontSize: 11, fontWeight: 700,
              cursor: loadingOpponent ? 'not-allowed' : 'pointer',
              opacity: loadingOpponent ? 0.6 : 1, flexShrink: 0,
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            {loadingOpponent ? (
              <>
                <span style={{ width: 10, height: 10, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                Loading
              </>
            ) : '🤖 Load'}
          </button>
        </div>

        {opponentError && (
          <div style={{ marginTop: 6, fontSize: 10, color: '#ef4444', background: 'rgba(239,68,68,0.1)', borderRadius: 6, padding: '4px 8px' }}>
            {opponentError}
          </div>
        )}

        {opponentSwapModeSubId && (
          <div style={{
            marginTop: 6, fontSize: 10, color: '#f59e0b',
            background: 'rgba(245,158,11,0.1)', borderRadius: 6, padding: '4px 8px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span>🔄 Click a starter to swap</span>
            <button onClick={clearOpponentSwapMode} style={{ color: '#888', background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }}>✕</button>
          </div>
        )}
      </div>

      {/* Player list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 6px' }}>
        {loadingOpponent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '0 6px' }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 32, borderRadius: 8 }} />
            ))}
          </div>
        )}

        {!loadingOpponent && (
          <>
            {starters.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0', marginBottom: 12, borderBottom: '1px solid #1a1a1a' }}>
                <MiniPitch players={starters.map(p => ({ ...p, rating: p.recentRating || 7.0 }))} />
              </div>
            )}
            
            {starters.length > 0 && (
              <>
                <div className="text-[10px] text-gray-500 uppercase tracking-wider px-2 mb-1 font-semibold">
                  Starting XI
                </div>
                {starters.map((p) => (
                  <PlayerRow
                    key={p.id} player={p}
                    onEdit={() => openRoleModal(p.id)}
                    onUpdate={updateOpponentPlayer}
                    swapModeSubId={opponentSwapModeSubId}
                    onStartSwap={setOpponentSwapMode}
                    onConfirmSwap={handleSwapConfirm}
                  />
                ))}

                {/* Tactical Bench */}
                <div style={{
                  marginTop: 12, padding: '10px 6px',
                  background: 'linear-gradient(180deg, #111 0%, #0a0a0a 100%)',
                  border: '1px solid #1c1c1c', borderRadius: 12,
                  boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px', marginBottom: 8 }}>
                    <span style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800 }}>
                      Tactical Bench
                    </span>
                    <span style={{ fontSize: 9, color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>
                      Click to Swap 🔄
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {subs.map((p) => (
                      <PlayerRow
                        key={p.id} player={p} muted
                        onEdit={() => openRoleModal(p.id)}
                        onUpdate={updateOpponentPlayer}
                        swapModeSubId={opponentSwapModeSubId}
                        onStartSwap={setOpponentSwapMode}
                        onConfirmSwap={handleSwapConfirm}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {starters.length === 0 && (
              <div style={{ textAlign: 'center', color: '#555', fontSize: 12, padding: '32px 16px' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>
                Enter an opponent team and click<br />
                <strong style={{ color: '#888' }}>Load</strong> to import squad
              </div>
            )}
          </>
        )}
      </div>

      {/* Recent Matches */}
      <RecentMatchesStrip matches={opponentRecentMatches} loading={loadingOpponentMatches} />

      {/* Cloud save/load strip */}
      <div style={{ padding: '8px 10px', borderTop: '1px solid #1a1a1a', display: 'flex', gap: 6 }}>
        <button
          onClick={handleSaveSquad}
          disabled={saving}
          title={user ? 'Save current opponent squad to your account' : 'Sign in to save squads'}
          style={{
            flex: 1, padding: '7px 0',
            background: user ? 'rgba(var(--accent-rgb),0.12)' : '#0d0d0d',
            border: `1px solid ${user ? 'rgba(var(--accent-rgb),0.3)' : '#1a1a1a'}`,
            borderRadius: 8, color: user ? 'var(--accent)' : '#444',
            fontSize: 11, fontWeight: 700, cursor: user ? 'pointer' : 'default',
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
          }}
        >
          {saving ? (
            <><span style={{ width: 10, height: 10, border: '2px solid rgba(255,255,255,0.2)', borderTopColor: 'var(--accent)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> Saving…</>
          ) : <>☁️ Save</>}
        </button>
        <button
          onClick={handleOpenSaved}
          title={user ? 'Load a previously saved squad' : 'Sign in to load squads'}
          style={{
            flex: 1, padding: '7px 0',
            background: '#0d0d0d', border: '1px solid #1a1a1a',
            borderRadius: 8, color: '#555',
            fontSize: 11, fontWeight: 600, cursor: user ? 'pointer' : 'default',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { if (user) { e.currentTarget.style.background = '#111'; e.currentTarget.style.color = '#888'; } }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#0d0d0d'; e.currentTarget.style.color = '#555'; }}
        >
          📁 Load Saved
        </button>
      </div>

      {/* Footer */}
      <div style={{ padding: '8px 10px', borderTop: '1px solid #1a1a1a' }}>
        <button
          onClick={resetOpponentPositions}
          style={{
            width: '100%', padding: '7px 0',
            background: '#111', borderRadius: 8,
            border: '1px solid #222', color: '#888',
            fontSize: 11, fontWeight: 600, cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.target.style.background = '#1a1a1a'; e.target.style.color = '#ccc'; }}
          onMouseLeave={e => { e.target.style.background = '#111'; e.target.style.color = '#888'; }}
        >
          Reset Positions
        </button>
      </div>

      {/* Saved squads list modal overlays */}
      {showSaved && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,10,10,0.95)', zIndex: 100, display: 'flex', flexDirection: 'column',
          padding: 12
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saved Squads</span>
            <button onClick={() => setShowSaved(false)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 800 }}>✕ CLOSE</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingList && <div style={{ color: '#888', fontSize: 11, textAlign: 'center', marginTop: 20 }}>Loading list...</div>}
            {!loadingList && savedSquads.length === 0 && <div style={{ color: '#555', fontSize: 11, textAlign: 'center', marginTop: 20 }}>No saved squads found</div>}
            {!loadingList && savedSquads.map((s) => (
              <button key={s.id} onClick={() => handleLoadSaved(s.id)} style={{
                width: '100%', textAlign: 'left', padding: '9px 12px', marginBottom: 4,
                background: '#111', border: '1px solid #1c1c1c', borderRadius: 8,
                color: '#ccc', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1c1c1c'; e.currentTarget.style.color = '#ccc'; }}
              >
                <span>{s.name}</span>
                <span style={{ fontSize: 10, color: '#555' }}>{s.formation} · {s.player_count} players</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {saveMsg && (
        <div style={{
          position: 'absolute', bottom: 50, left: 12, right: 12,
          background: 'rgba(0,0,0,0.85)', color: '#fff', fontSize: 11, fontWeight: 600,
          padding: '8px 12px', borderRadius: 8, border: '1px solid #222',
          textAlign: 'center', zIndex: 110, pointerEvents: 'none'
        }}>
          {saveMsg}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-green {
          0%, 100% { box-shadow: 0 0 8px rgba(16, 185, 129, 0.2); }
          50% { box-shadow: 0 0 14px rgba(16, 185, 129, 0.4); }
        }
        @keyframes pulse-purple {
          0%, 100% { box-shadow: 0 0 8px rgba(139, 92, 246, 0.2); }
          50% { box-shadow: 0 0 14px rgba(139, 92, 246, 0.4); }
        }
        .fade-in-badge {
          animation: fade-in-badge-anim 0.3s ease-out forwards;
        }
        @keyframes fade-in-badge-anim {
          from { opacity: 0; transform: translateY(-3px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
