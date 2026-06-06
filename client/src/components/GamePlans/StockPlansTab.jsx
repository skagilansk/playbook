import { useState } from 'react';
import { STOCK_PLANS } from '../../lib/stockPlans';
import useStore from '../../store/useStore';

const STYLE_COLORS = {
  'Pressing': '#f59e0b', 'Counter-Attack': '#3b82f6', 'Possession': '#8b5cf6',
  'High-Line': '#ef4444', 'Low-Block': '#6b7280', 'Wing-Play': '#10b981',
  'Tiki-Taka': '#ec4899', 'Direct': '#f97316', 'Balanced': '#06b6d4',
};
const DIFF_COLORS = { Easy: '#22c55e', Medium: '#f59e0b', Hard: '#ef4444', 'Very Hard': '#7c3aed' };

export default function StockPlansTab({ onLoad, onSave }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');

  const styles = ['All', ...new Set(STOCK_PLANS.map(p => p.style))];
  const filtered = filter === 'All' ? STOCK_PLANS : STOCK_PLANS.filter(p => p.style === filter);

  const plan = selected ? STOCK_PLANS.find(p => p.id === selected) : null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, height: '100%' }}>

      {/* ── List ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Filter chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 4 }}>
          {styles.map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: '4px 10px', borderRadius: 20, border: `1px solid ${filter === s ? (STYLE_COLORS[s] || '#06b6d4') : '#1c1c1c'}`,
              background: filter === s ? (STYLE_COLORS[s] || '#06b6d4') + '20' : 'transparent',
              color: filter === s ? (STYLE_COLORS[s] || '#06b6d4') : '#555',
              fontSize: 10, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>{s}</button>
          ))}
        </div>

        {filtered.map(p => {
          const accent = STYLE_COLORS[p.style] || '#888';
          const isSelected = selected === p.id;
          return (
            <button key={p.id} onClick={() => setSelected(isSelected ? null : p.id)} style={{
              textAlign: 'left', padding: '12px 14px', borderRadius: 12,
              border: `1px solid ${isSelected ? accent + '60' : '#1c1c1c'}`,
              background: isSelected ? accent + '12' : '#0d0d0d',
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: isSelected ? `0 0 12px ${accent}20` : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#fff' : '#ccc' }}>{p.title}</span>
                <span style={{
                  fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                  background: DIFF_COLORS[p.difficulty] + '20', color: DIFF_COLORS[p.difficulty],
                  flexShrink: 0, marginLeft: 6,
                }}>{p.difficulty}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{
                  fontSize: 9, padding: '2px 7px', borderRadius: 10, fontWeight: 700,
                  background: accent + '20', color: accent, border: `1px solid ${accent}30`,
                  textTransform: 'uppercase',
                }}>{p.style}</span>
                <span style={{ fontSize: 10, color: '#555', fontFamily: 'monospace' }}>{p.formation}</span>
                <span style={{ fontSize: 10, color: '#444', marginLeft: 'auto' }}>{p.manager}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Detail ── */}
      <div style={{ overflowY: 'auto' }}>
        {!plan && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', height: 300, color: '#333', textAlign: 'center', gap: 10,
          }}>
            <div style={{ fontSize: 40 }}>📋</div>
            <div style={{ fontSize: 14 }}>Select a plan from the list to preview it</div>
          </div>
        )}
        {plan && (() => {
          const accent = STYLE_COLORS[plan.style] || '#888';
          return (
            <div style={{
              background: '#0d0d0d', border: `1px solid ${accent}30`,
              borderRadius: 16, overflow: 'hidden',
              boxShadow: `0 0 30px ${accent}10`,
            }}>
              {/* Hero header */}
              <div style={{
                padding: '20px 22px',
                background: `linear-gradient(135deg, ${accent}18, #0d0d0d)`,
                borderBottom: `1px solid ${accent}20`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800, color: '#fff' }}>{plan.title}</h3>
                    <span style={{ fontSize: 12, color: '#666' }}>{plan.manager}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{
                      padding: '4px 12px', borderRadius: 20, fontWeight: 700, fontSize: 11,
                      background: accent + '20', color: accent, border: `1px solid ${accent}40`,
                      textTransform: 'uppercase',
                    }}>{plan.style}</span>
                    <span style={{
                      fontFamily: 'monospace', fontWeight: 800, fontSize: 14,
                      color: accent, background: accent + '15', border: `1px solid ${accent}30`,
                      padding: '4px 10px', borderRadius: 8,
                    }}>{plan.formation}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '4px 8px', borderRadius: 6,
                      background: DIFF_COLORS[plan.difficulty] + '20', color: DIFF_COLORS[plan.difficulty],
                    }}>{plan.difficulty}</span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: '#999', lineHeight: 1.7 }}>{plan.aiSummary}</p>
              </div>

              <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Key Instructions */}
                <div>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>📋 Key Instructions</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {plan.keyInstructions.map((ins, i) => (
                      <div key={i} style={{ display: 'flex', gap: 10, fontSize: 12, color: '#ccc', lineHeight: 1.5 }}>
                        <span style={{ color: accent, fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Two-column: Defensive + Attacking */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 6 }}>🛡 DEFENSIVE SHAPE</div>
                    <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.6 }}>{plan.defensiveShape}</p>
                  </div>
                  <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 6 }}>⚡ ATTACKING PHASE</div>
                    <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.6 }}>{plan.attackingPhase}</p>
                  </div>
                </div>

                {/* Set piece */}
                <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 6 }}>🎯 SET PIECE FOCUS</div>
                  <p style={{ margin: 0, fontSize: 11, color: '#999', lineHeight: 1.6 }}>{plan.setPieceFocus}</p>
                </div>

                {/* Key players */}
                <div>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>⭐ Key Player Roles</div>
                  {plan.keyPlayers.map((kp, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 12, padding: '8px 10px', borderRadius: 8,
                      background: '#111', marginBottom: 6,
                    }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: accent, minWidth: 110 }}>{kp.name}</span>
                      <span style={{ fontSize: 11, color: '#888' }}>{kp.instruction}</span>
                    </div>
                  ))}
                </div>

                {/* Playstyle Replay */}
                {plan.playbackFrames && (
                  <div style={{
                    background: '#111', borderRadius: 12, padding: '16px', border: `1px solid ${accent}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>🎥 Playstyle Replay</div>
                      <div style={{ fontSize: 11, color: '#888' }}>Visualize this tactic with an animated replay</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button 
                        onClick={() => useStore.getState().previewAnimation(plan.playbackFrames)}
                        style={{
                          padding: '8px 16px', borderRadius: 8, border: `1px solid ${accent}40`,
                          background: 'transparent', color: accent, fontSize: 11, fontWeight: 700, cursor: 'pointer'
                        }}
                      >▶ Play Preview</button>
                      <button 
                        onClick={() => {
                          useStore.getState().startRecording();
                          useStore.getState().previewAnimation(plan.playbackFrames);
                        }}
                        style={{
                          padding: '8px 16px', borderRadius: 8, border: 'none',
                          background: `linear-gradient(135deg, #ef4444, #b91c1c)`, color: '#fff', 
                          fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                        }}
                      >🔴 Record & Download</button>
                    </div>
                  </div>
                )}

                {/* Tags */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {plan.tags.map((t, i) => (
                    <span key={i} style={{
                      fontSize: 9, padding: '3px 8px', borderRadius: 4, fontWeight: 700,
                      background: '#111', border: '1px solid #1c1c1c', color: '#555',
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>{t}</span>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                  <button onClick={() => {
                    onLoad(plan);
                    useStore.getState().addToClipboard({ ...plan, type: 'stock' });
                  }} style={{
                    flex: 1, padding: '12px 0', borderRadius: 10, border: 'none',
                    background: `linear-gradient(135deg, ${accent}, ${accent}aa)`,
                    color: '#000', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  }}>
                    📋 Load to Board
                  </button>
                  <button onClick={() => onSave(plan)} style={{
                    flex: 1, padding: '12px 0', borderRadius: 10,
                    border: `1px solid ${accent}40`, background: accent + '10',
                    color: accent, fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  }}>
                    ☁ Save to My Plans
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
