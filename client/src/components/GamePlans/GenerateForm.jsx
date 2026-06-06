/**
 * GenerateForm.jsx — Form to generate AI game plans
 */
import { useState } from 'react';

const STYLE_OPTIONS = [
  'Any (AI decides)', 'Pressing', 'Counter-Attack', 'Possession',
  'High-Line', 'Low-Block', 'Wing-Play', 'Tiki-Taka', 'Direct',
];

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, color: '#666', fontWeight: 600, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', boxSizing: 'border-box',
  background: '#0d0d0d', border: '1px solid #222',
  borderRadius: 8, color: '#fff', fontSize: 12,
  padding: '8px 12px', outline: 'none', transition: 'border-color 0.2s',
};

export default function GenerateForm({ onGenerate, isGenerating, ourTeamName, formation, onOpponentChange, onCompetitionChange }) {
  const [opponent,      setOpponent]      = useState('');
  const [matchDate,     setMatchDate]     = useState('');
  const [venue,         setVenue]         = useState('');
  const [competition,   setCompetition]   = useState('');
  const [opponentStyle, setOpponentStyle] = useState('Any (AI decides)');
  const [count,         setCount]         = useState(3);

  const handleOpponentChange = (val) => {
    setOpponent(val);
    onOpponentChange?.(val);
  };

  const handleCompetitionChange = (val) => {
    setCompetition(val);
    onCompetitionChange?.(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate({
      opponent:      opponent.trim() || 'Unknown Opponent',
      matchDate:     matchDate || null,
      venue:         venue.trim() || null,
      competition:   competition.trim() || null,
      opponentStyle: opponentStyle === 'Any (AI decides)' ? '' : opponentStyle,
      count,
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Context strip */}
      <div style={{
        background: '#0a0a0a', border: '1px solid #1c1c1c', borderRadius: 10,
        padding: '10px 14px', display: 'flex', gap: 20,
      }}>
        <div>
          <div style={{ fontSize: 9, color: '#555', textTransform: 'uppercase', fontWeight: 700 }}>Our Team</div>
          <div style={{ fontSize: 13, color: '#ddd', fontWeight: 700, marginTop: 2 }}>{ourTeamName || 'My Team'}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, color: '#555', textTransform: 'uppercase', fontWeight: 700 }}>Formation</div>
          <div style={{ fontSize: 13, color: '#ddd', fontWeight: 700, marginTop: 2, fontFamily: 'monospace' }}>{formation || '4-3-3'}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Opponent *">
          <input
            value={opponent} onChange={e => handleOpponentChange(e.target.value)}
            placeholder="e.g. Liverpool"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#222'}
          />
        </Field>
        <Field label="Match Date">
          <input
            type="date" value={matchDate} onChange={e => setMatchDate(e.target.value)}
            style={{ ...inputStyle, colorScheme: 'dark' }}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#222'}
          />
        </Field>
        <Field label="Venue">
          <input
            value={venue} onChange={e => setVenue(e.target.value)}
            placeholder="e.g. Anfield"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#222'}
          />
        </Field>
        <Field label="Competition">
          <input
            value={competition} onChange={e => handleCompetitionChange(e.target.value)}
            placeholder="e.g. Premier League"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#222'}
          />
        </Field>
      </div>

      <Field label="Opponent's Style">
        <select
          value={opponentStyle} onChange={e => setOpponentStyle(e.target.value)}
          style={{ ...inputStyle, cursor: 'pointer' }}
          onFocus={e => e.target.style.borderColor = '#06b6d4'}
          onBlur={e => e.target.style.borderColor = '#222'}
        >
          {STYLE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>

      <Field label={`Plans to Generate: ${count}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input
            type="range" min={1} max={5} value={count}
            onChange={e => setCount(Number(e.target.value))}
            style={{ flex: 1, accentColor: '#06b6d4' }}
          />
          <div style={{ display: 'flex', gap: 4 }}>
            {[1,2,3,4,5].map(n => (
              <button
                key={n} type="button"
                onClick={() => setCount(n)}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  border: `1px solid ${count === n ? '#06b6d4' : '#222'}`,
                  background: count === n ? '#06b6d420' : 'transparent',
                  color: count === n ? '#06b6d4' : '#555',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                }}
              >{n}</button>
            ))}
          </div>
        </div>
      </Field>

      <button
        type="submit"
        disabled={isGenerating}
        style={{
          padding: '13px 0',
          borderRadius: 10, border: 'none',
          background: isGenerating
            ? '#1a1a1a'
            : 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
          color: isGenerating ? '#555' : '#fff',
          fontSize: 14, fontWeight: 700,
          cursor: isGenerating ? 'not-allowed' : 'pointer',
          transition: 'all 0.25s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          letterSpacing: '0.03em',
        }}
      >
        {isGenerating ? (
          <>
            <span style={{
              width: 14, height: 14, border: '2px solid #333',
              borderTopColor: '#06b6d4', borderRadius: '50%',
              display: 'inline-block', animation: 'spin 0.7s linear infinite',
            }} />
            Generating Plans…
          </>
        ) : (
          <>🤖 Generate {count} Game Plan{count !== 1 ? 's' : ''}</>
        )}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}
