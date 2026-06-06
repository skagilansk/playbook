import { useState } from 'react';

const STYLE_COLORS = {
  'Pressing':       '#f59e0b',
  'Counter-Attack': '#3b82f6',
  'Possession':     '#8b5cf6',
  'High-Line':      '#ef4444',
  'Low-Block':      '#6b7280',
  'Wing-Play':      '#10b981',
  'Tiki-Taka':      '#ec4899',
  'Direct':         '#f97316',
  'Balanced':       '#06b6d4',
};

function StyleBadge({ style }) {
  const color = STYLE_COLORS[style] || '#888';
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20,
      color, background: color + '20', border: `1px solid ${color}40`,
      letterSpacing: '0.04em', textTransform: 'uppercase',
    }}>
      {style}
    </span>
  );
}

function Section({ icon, label, children }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 10, color: '#666', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>{icon}</span>{label}
      </div>
      {children}
    </div>
  );
}

export default function GamePlanCard({ plan, index, onActivate, onDelete, onLoad, isActive, isSaved }) {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const id = plan._id || plan.id || index;
  const accentColor = STYLE_COLORS[plan.style] || '#06b6d4';

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!confirm('Delete this game plan?')) return;
    setDeleting(true);
    await onDelete?.(id);
    setDeleting(false);
  };

  return (
    <div
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${accentColor}15, #0d0d0d)`
          : '#0d0d0d',
        border: `1px solid ${isActive ? accentColor + '50' : '#1c1c1c'}`,
        borderRadius: 14,
        overflow: 'hidden',
        transition: 'all 0.25s',
        boxShadow: isActive ? `0 0 20px ${accentColor}18` : 'none',
      }}
    >
      {/* Card Header */}
      <div
        style={{ padding: '14px 16px', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setExpanded(v => !v)}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          {/* Number badge */}
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: accentColor + '20', border: `1px solid ${accentColor}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 800, color: accentColor,
          }}>
            {index + 1}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#f0f0f0' }}>
                {plan.title}
              </span>
              {isActive && (
                <span style={{
                  fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 20,
                  background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e40',
                }}>● ACTIVE</span>
              )}
              {isSaved && !isActive && (
                <span style={{
                  fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 20,
                  background: '#ffffff08', color: '#555', border: '1px solid #222',
                }}>SAVED</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <StyleBadge style={plan.style} />
              <span style={{ fontSize: 11, color: '#555', fontFamily: 'monospace', fontWeight: 700 }}>
                {plan.formation}
              </span>
              {plan.opponent && (
                <span style={{ fontSize: 10, color: '#444' }}>vs {plan.opponent}</span>
              )}
            </div>
          </div>

          {/* Expand chevron */}
          <span style={{
            color: '#444', fontSize: 12, transition: 'transform 0.2s',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            flexShrink: 0, marginTop: 4,
          }}>▼</span>
        </div>

        {/* Summary always visible */}
        {plan.aiSummary && (
          <p style={{
            marginTop: 10, fontSize: 12, color: '#888', lineHeight: 1.6,
            paddingLeft: 38,
          }}>
            {plan.aiSummary}
          </p>
        )}
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ padding: '0 16px 14px 16px', borderTop: '1px solid #1a1a1a' }}>

          {/* Key Instructions */}
          {plan.keyInstructions?.length > 0 && (
            <Section icon="📋" label="Key Instructions">
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {plan.keyInstructions.map((ins, i) => (
                  <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#bbb', lineHeight: 1.5 }}>
                    <span style={{ color: accentColor, fontWeight: 700, flexShrink: 0 }}>›</span>
                    <span>{ins}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Three columns: pressing / defensive / attacking */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
            {plan.defensiveShape && (
              <div style={{ background: '#111', borderRadius: 10, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 5 }}>🛡 DEFENSIVE SHAPE</div>
                <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.5 }}>{plan.defensiveShape}</p>
              </div>
            )}
            {plan.attackingPhase && (
              <div style={{ background: '#111', borderRadius: 10, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 5 }}>⚡ ATTACKING PHASE</div>
                <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.5 }}>{plan.attackingPhase}</p>
              </div>
            )}
          </div>

          {plan.setPieceFocus && (
            <div style={{ marginTop: 10, background: '#111', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 5 }}>🎯 SET PIECES</div>
              <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.5 }}>{plan.setPieceFocus}</p>
            </div>
          )}

          {/* Pressing triggers */}
          {plan.pressingTriggers?.length > 0 && (
            <Section icon="⚡" label="Press Triggers">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {plan.pressingTriggers.map((t, i) => (
                  <span key={i} style={{
                    fontSize: 10, color: '#bbb', background: '#1a1a1a',
                    border: '1px solid #2a2a2a', borderRadius: 6, padding: '4px 8px',
                  }}>{t}</span>
                ))}
              </div>
            </Section>
          )}

          {/* Key players */}
          {plan.keyPlayers?.length > 0 && (
            <Section icon="⭐" label="Key Player Roles">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {plan.keyPlayers.map((kp, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                    background: '#111', borderRadius: 8, padding: '8px 10px',
                  }}>
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: accentColor,
                      flexShrink: 0, minWidth: 90, lineHeight: 1.4,
                    }}>{kp.name}</span>
                    <span style={{ fontSize: 11, color: '#888', lineHeight: 1.4 }}>{kp.instruction}</span>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Tags */}
          {plan.tags?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 12 }}>
              {plan.tags.map((tag, i) => (
                <span key={i} style={{
                  fontSize: 9, color: '#555', background: '#111',
                  border: '1px solid #1c1c1c', borderRadius: 4, padding: '2px 7px',
                  textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em',
                }}>{tag}</span>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            {!isActive && onActivate && (
              <button
                onClick={(e) => { e.stopPropagation(); onActivate(id); }}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                  background: accentColor, color: '#000', fontSize: 12,
                  fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                ✓ Set Active
              </button>
            )}
            {onLoad && (
              <button
                onClick={(e) => { e.stopPropagation(); onLoad(plan); }}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 8,
                  border: '1px solid #2a2a2a', background: '#111',
                  color: '#ccc', fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#ccc'; }}
              >
                📋 Load to Board
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '8px 14px', borderRadius: 8,
                  border: '1px solid #2a2a2a', background: 'transparent',
                  color: '#555', fontSize: 12, cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#555'; }}
              >
                {deleting ? '…' : '🗑'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
