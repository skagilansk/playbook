/**
 * CustomPlanForm.jsx — Form to manually create and save custom tactical game plans
 */
import { useState } from 'react';

const STYLE_OPTIONS = [
  'Balanced', 'Pressing', 'Counter-Attack', 'Possession',
  'High-Line', 'Low-Block', 'Wing-Play', 'Tiki-Taka', 'Direct',
];

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: 10, color: '#888', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', boxSizing: 'border-box',
  background: '#0d0d0d', border: '1px solid #1c1c1c',
  borderRadius: 8, color: '#fff', fontSize: 12,
  padding: '8px 12px', outline: 'none', transition: 'border-color 0.2s',
};

const textareaStyle = {
  ...inputStyle,
  resize: 'vertical',
  minHeight: '70px',
  fontFamily: 'inherit',
};

export default function CustomPlanForm({ onSave, isSaving, starters = [], currentFormation = '4-3-3' }) {
  const [title,            setTitle]            = useState('');
  const [opponent,         setOpponent]         = useState('');
  const [matchDate,        setMatchDate]        = useState('');
  const [venue,            setVenue]            = useState('');
  const [competition,      setCompetition]      = useState('');
  const [style,            setStyle]            = useState('Balanced');
  const [aiSummary,        setAiSummary]        = useState('');
  const [defensiveShape,   setDefensiveShape]   = useState('');
  const [attackingPhase,   setAttackingPhase]   = useState('');
  const [setPieceFocus,    setSetPieceFocus]    = useState('');
  const [rawInstructions,  setRawInstructions]  = useState('');
  const [rawTriggers,      setRawTriggers]      = useState('');
  const [tagsInput,        setTagsInput]        = useState('');

  // Player-specific instructions state
  // We index player instructions by player number or index
  const [playerDirectives, setPlayerDirectives] = useState({});

  const handleDirectiveChange = (num, val) => {
    setPlayerDirectives(prev => ({
      ...prev,
      [num]: val
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Split newline values
    const keyInstructions = rawInstructions
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const pressingTriggers = rawTriggers
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    // Split tags
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    // Build key players list
    const keyPlayers = starters
      .filter(p => playerDirectives[p.number]?.trim())
      .map(p => ({
        name: p.name,
        instruction: playerDirectives[p.number].trim()
      }));

    onSave({
      title: title.trim(),
      opponent: opponent.trim(),
      matchDate: matchDate || null,
      venue: venue.trim() || null,
      competition: competition.trim() || null,
      style,
      formation: currentFormation,
      aiSummary: aiSummary.trim(),
      defensiveShape: defensiveShape.trim(),
      attackingPhase: attackingPhase.trim(),
      setPieceFocus: setPieceFocus.trim(),
      keyInstructions,
      pressingTriggers,
      keyPlayers,
      tags
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      
      {/* Group: Identity & Metadata */}
      <div style={{ background: '#070707', border: '1px solid #141414', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
          General Match Context
        </div>
        
        <Field label="Plan Title *">
          <input
            value={title} onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Counter-Press and Overload Wings"
            style={inputStyle} required
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Field label="Opponent">
            <input
              value={opponent} onChange={e => setOpponent(e.target.value)}
              placeholder="e.g. Liverpool"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
          <Field label="Match Date">
            <input
              type="date" value={matchDate} onChange={e => setMatchDate(e.target.value)}
              style={{ ...inputStyle, colorScheme: 'dark' }}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
          <Field label="Venue">
            <input
              value={venue} onChange={e => setVenue(e.target.value)}
              placeholder="e.g. Anfield"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
          <Field label="Competition">
            <input
              value={competition} onChange={e => setCompetition(e.target.value)}
              placeholder="e.g. Premier League"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Field label="Tactical Style">
            <select
              value={style} onChange={e => setStyle(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            >
              {STYLE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Selected Formation">
            <div style={{ ...inputStyle, background: '#050505', color: '#888', fontWeight: 'bold', fontFamily: 'monospace' }}>
              {currentFormation}
            </div>
          </Field>
        </div>
      </div>

      {/* Group: Strategic suggestions */}
      <div style={{ background: '#070707', border: '1px solid #141414', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
          Tactical Ideas & Strategy
        </div>

        <Field label="Main Plan Summary">
          <textarea
            value={aiSummary} onChange={e => setAiSummary(e.target.value)}
            placeholder="Summarize the core plan, tactical approach, and overall philosophy for this match..."
            style={textareaStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Field label="Counter Plan / Defensive Shape">
            <textarea
              value={defensiveShape} onChange={e => setDefensiveShape(e.target.value)}
              placeholder="E.g., Drop to low block 4-5-1, protect half-spaces, trigger press on fullbacks..."
              style={textareaStyle}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
          <Field label="Attacking Phase">
            <textarea
              value={attackingPhase} onChange={e => setAttackingPhase(e.target.value)}
              placeholder="E.g., Overlap via left wingback, switch play quickly, direct passes to ST..."
              style={textareaStyle}
              onFocus={e => e.target.style.borderColor = '#06b6d4'}
              onBlur={e => e.target.style.borderColor = '#1c1c1c'}
            />
          </Field>
        </div>

        <Field label="Set Piece Strategy">
          <textarea
            value={setPieceFocus} onChange={e => setSetPieceFocus(e.target.value)}
            placeholder="E.g., Near-post flick-on on corners, keeper screening on free kicks..."
            style={textareaStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>
      </div>

      {/* Group: Key Lists */}
      <div style={{ background: '#070707', border: '1px solid #141414', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
          Tactical Checklists
        </div>

        <Field label="Key Instructions (one per line)">
          <textarea
            value={rawInstructions} onChange={e => setRawInstructions(e.target.value)}
            placeholder="Instruction 1&#10;Instruction 2&#10;Instruction 3"
            style={{ ...textareaStyle, minHeight: '90px' }}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>

        <Field label="Pressing Triggers (one per line)">
          <textarea
            value={rawTriggers} onChange={e => setRawTriggers(e.target.value)}
            placeholder="Opponent keeper ball release&#10;Heavy touch by midfield pivot&#10;Backpasses"
            style={{ ...textareaStyle, minHeight: '90px' }}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>
      </div>

      {/* Group: Player Directives */}
      {starters.length > 0 && (
        <div style={{ background: '#070707', border: '1px solid #141414', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
            Starting XI Player Directives
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '280px', overflowY: 'auto', paddingRight: 4 }}>
            {starters.map((p, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10, alignItems: 'center', background: '#090909', border: '1px solid #111', borderRadius: 8, padding: '6px 10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, background: '#1c1c1c', border: '1px solid #222', borderRadius: 5, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb' }}>
                    {p.number}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#ddd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontSize: 9, color: '#06b6d4', fontWeight: 700, fontFamily: 'monospace' }}>{p.position}</div>
                  </div>
                </div>
                <input
                  value={playerDirectives[p.number] || ''}
                  onChange={e => handleDirectiveChange(p.number, e.target.value)}
                  placeholder={`Directive for ${p.name}...`}
                  style={{ ...inputStyle, padding: '6px 10px', fontSize: 11 }}
                  onFocus={e => e.target.style.borderColor = '#06b6d4'}
                  onBlur={e => e.target.style.borderColor = '#1c1c1c'}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group: Metadata & Save */}
      <div style={{ background: '#070707', border: '1px solid #141414', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Field label="Tags (comma-separated)">
          <input
            value={tagsInput} onChange={e => setTagsInput(e.target.value)}
            placeholder="e.g. counter-press, wings, high-intensity"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = '#1c1c1c'}
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        style={{
          padding: '13px 0',
          borderRadius: 10, border: 'none',
          background: isSaving
            ? '#1a1a1a'
            : 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
          color: isSaving ? '#555' : '#fff',
          fontSize: 14, fontWeight: 700,
          cursor: isSaving ? 'not-allowed' : 'pointer',
          transition: 'all 0.25s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          letterSpacing: '0.03em',
        }}
      >
        {isSaving ? (
          <>
            <span style={{
              width: 14, height: 14, border: '2px solid #333',
              borderTopColor: '#06b6d4', borderRadius: '50%',
              display: 'inline-block', animation: 'spin 0.7s linear infinite',
            }} />
            Saving Game Plan…
          </>
        ) : (
          <>💾 Save Game Plan</>
        )}
      </button>
    </form>
  );
}
