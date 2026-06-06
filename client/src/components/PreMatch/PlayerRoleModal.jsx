import { useState, useEffect } from 'react';
import useStore from '../../store/useStore';
import { askGemini } from '../../lib/gemini';

const positions = ['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST','LWB','RWB','CF'];

const zones = [
  ['Left Wing\nAttack','Central\nAttack','Right Wing\nAttack'],
  ['Left\nMidfield','Central\nMidfield','Right\nMidfield'],
  ['Left\nDefence','Central\nDefence','Right\nDefence'],
];

export default function PlayerRoleModal() {
  const { selectedPlayerId, players, opponentPlayers, updatePlayer, updateOpponentPlayer, closeRoleModal, formation } = useStore();
  const isOpponent = selectedPlayerId?.startsWith('op');
  const player = isOpponent 
    ? opponentPlayers.find((p) => p.id === selectedPlayerId)
    : players.find((p) => p.id === selectedPlayerId);

  const [name, setName]         = useState('');
  const [number, setNumber]     = useState(1);
  const [position, setPosition] = useState('CM');
  const [role, setRole]         = useState('');
  const [roleNote, setRoleNote] = useState('');
  const [zone, setZone]         = useState(null);
  const [color, setColor]       = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError]   = useState(null);

  useEffect(() => {
    if (player) {
      setName(player.name);
      setNumber(player.number);
      setPosition(player.position);
      setRole(player.role || '');
      setRoleNote(player.roleNote || '');
      setZone(player.zone);
      setColor(player.color || null);
    }
  }, [player]);

  if (!player) return null;

  const handleSave = () => {
    const updates = { name, number, position, role, roleNote, zone, color };
    if (isOpponent) {
      updateOpponentPlayer(player.id, updates);
    } else {
      updatePlayer(player.id, updates);
    }
    closeRoleModal();
  };

  const handleAiRole = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const prompt = `For a football player named "${name}" playing ${position} in a ${formation} formation, suggest a specific tactical role name and detailed instructions (3-4 sentences) covering: pressing triggers, movement patterns, defensive duties, attacking duties. Return ONLY this JSON (no markdown): {"roleName":"...","roleDescription":"..."}`;
      const data = await askGemini(prompt);
      if (data.roleName) setRole(data.roleName);
      if (data.roleDescription) setRoleNote(data.roleDescription);
    } catch (err) {
      setAiError(err.message || 'AI generation failed. Try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', background: '#111', color: '#fff',
    fontSize: 13, padding: '8px 12px', borderRadius: 8,
    border: '1px solid #222', outline: 'none', fontFamily: 'inherit',
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
      }}
      onClick={closeRoleModal}
    >
      <div
        style={{
          background: '#0a0a0a', borderRadius: 16, border: '1px solid #1a1a1a',
          width: 480, maxHeight: '88vh', overflowY: 'auto',
          boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '16px 20px 14px', borderBottom: '1px solid #1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800, color: '#fff',
            }}>
              {number}
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Player Settings</h3>
            {player.isSub && (
              <span style={{ fontSize: 10, fontWeight: 700, color: '#f59e0b', background: 'rgba(245,158,11,0.15)', padding: '2px 8px', borderRadius: 100 }}>
                SUBSTITUTE
              </span>
            )}
          </div>
          <button onClick={closeRoleModal} style={{ color: '#555', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Name & Number */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = '#222'} />
            </div>
            <div style={{ width: 76 }}>
              <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Jersey #</label>
              <input type="number" value={number} onChange={(e) => setNumber(parseInt(e.target.value) || 0)} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = '#222'} />
            </div>
          </div>

          {/* Position */}
          <div>
            <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Position</label>
            <select value={position} onChange={(e) => setPosition(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = '#222'}>
              {positions.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Tactical Role + AI */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>Tactical Role</label>
              <button
                onClick={handleAiRole}
                disabled={aiLoading}
                style={{
                  fontSize: 10, fontWeight: 700, color: aiLoading ? '#555' : 'var(--accent)',
                  background: 'none', border: 'none', cursor: aiLoading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 4,
                }}
              >
                {aiLoading ? (
                  <>
                    <span style={{ width: 10, height: 10, border: '2px solid rgba(255,255,255,0.15)', borderTopColor: 'var(--accent)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                    Generating...
                  </>
                ) : '✨ Generate with AI'}
              </button>
            </div>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Deep-lying Playmaker"
              style={{ ...inputStyle, fontSize: 13 }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = '#222'}
            />
            {aiError && (
              <div style={{ marginTop: 6, fontSize: 10, color: '#ef4444', background: 'rgba(239,68,68,0.1)', borderRadius: 6, padding: '4px 8px' }}>
                {aiError}
              </div>
            )}
          </div>

          {/* Role description */}
          <div>
            <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Role Instructions</label>
            <textarea
              value={roleNote}
              onChange={(e) => setRoleNote(e.target.value)}
              placeholder="Pressing triggers, movement patterns, duties..."
              rows={3}
              style={{ ...inputStyle, resize: 'none', fontSize: 12 }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = '#222'}
            />
          </div>

          {/* Custom Player Color */}
          <div>
            <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>Token Color</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                onClick={() => setColor(null)}
                style={{
                  width: 24, height: 24, borderRadius: '50%',
                  border: color === null ? '2px solid #fff' : '1px solid #333',
                  background: 'linear-gradient(45deg, #ef4444, #3b82f6)',
                  cursor: 'pointer',
                  boxShadow: color === null ? '0 0 8px rgba(255,255,255,0.4)' : 'none',
                  transition: 'all 0.15s'
                }}
                title="Default team color"
              />
              {['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ffffff'].map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    width: 24, height: 24, borderRadius: '50%',
                    border: color === c ? '2px solid #fff' : '1px solid #333',
                    background: c,
                    cursor: 'pointer',
                    boxShadow: color === c ? `0 0 10px ${c}` : 'none',
                    transition: 'all 0.15s'
                  }}
                />
              ))}
              
              {/* Custom Color Input Option */}
              <div 
                style={{ 
                  position: 'relative', 
                  width: 24, 
                  height: 24, 
                  borderRadius: '50%', 
                  border: color !== null && !['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ffffff'].includes(color) ? '2px solid #fff' : '1px solid #333',
                  background: color !== null && !['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ffffff'].includes(color) ? color : 'linear-gradient(135deg, #ff0055, #00ffaa, #0055ff)',
                  boxShadow: color !== null && !['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ffffff'].includes(color) ? `0 0 10px ${color}` : 'none',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  transition: 'all 0.15s'
                }}
                title="Choose custom color..."
              >
                <input
                  type="color"
                  value={color && !['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ffffff'].includes(color) ? color : '#ffffff'}
                  onChange={(e) => setColor(e.target.value)}
                  style={{
                    position: 'absolute',
                    top: -4,
                    left: -4,
                    width: 32,
                    height: 32,
                    opacity: 0,
                    cursor: 'pointer'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Primary Zone */}
          <div>
            <label style={{ fontSize: 10, color: '#555', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>Primary Zone</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, width: 180, margin: '0 auto' }}>
              {zones.flat().map((label, i) => (
                <button
                  key={i}
                  onClick={() => setZone(zone === i ? null : i)}
                  style={{
                    aspectRatio: '1', borderRadius: 6, fontSize: 8,
                    fontWeight: 700, lineHeight: 1.3, cursor: 'pointer',
                    transition: 'all 0.15s', border: 'none',
                    background: zone === i ? 'var(--accent)' : '#111',
                    color: zone === i ? '#fff' : '#555',
                  }}
                >
                  {label.split('\n').map((l, j) => <div key={j}>{l}</div>)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #1a1a1a', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            onClick={closeRoleModal}
            style={{ padding: '8px 16px', background: 'none', border: 'none', color: '#666', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: '8px 20px', background: 'var(--accent)', border: 'none',
              color: '#fff', fontSize: 12, fontWeight: 700, borderRadius: 8,
              cursor: 'pointer', boxShadow: '0 4px 16px rgba(var(--accent-rgb),0.3)',
              transition: 'all 0.2s',
            }}
          >
            Save Player
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
