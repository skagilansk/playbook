import { useState } from 'react';
import { SCENARIO_PLANS } from '../../lib/stockPlans';
import useStore from '../../store/useStore';

const URGENCY_COLORS = { low: '#6b7280', medium: '#f59e0b', high: '#ef4444', critical: '#7c3aed' };
const CAT_ICONS = { 'In-Game': '🎮', 'Advantage': '⚡', 'Tactical': '🧠', 'Management': '📊', 'Set Piece': '🎯' };

export default function ScenariosTab({ onApply }) {
  const [selected, setSelected] = useState(null);
  const [catFilter, setCatFilter] = useState('All');
  const previewVideo = useStore(s => s.previewVideo);

  const cats = ['All', ...new Set(SCENARIO_PLANS.map(s => s.category))];
  const filtered = catFilter === 'All' ? SCENARIO_PLANS : SCENARIO_PLANS.filter(s => s.category === catFilter);
  const plan = selected ? SCENARIO_PLANS.find(s => s.id === selected) : null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, height: '100%' }}>

      {/* ── Scenario List ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Category filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 4 }}>
          {cats.map(c => (
            <button key={c} onClick={() => setCatFilter(c)} style={{
              padding: '3px 9px', borderRadius: 20, fontSize: 10, fontWeight: 700,
              border: `1px solid ${catFilter === c ? '#06b6d4' : '#1c1c1c'}`,
              background: catFilter === c ? '#06b6d420' : 'transparent',
              color: catFilter === c ? '#06b6d4' : '#555',
              cursor: 'pointer', transition: 'all 0.15s', textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>{c}</button>
          ))}
        </div>

        {filtered.map(s => {
          const urgencyColor = URGENCY_COLORS[s.urgency] || '#888';
          const isSelected = selected === s.id;
          return (
            <button key={s.id} onClick={() => {
              setSelected(isSelected ? null : s.id);
              if (!isSelected && s.formation) {
                useStore.getState().setFormation(s.formation);
              }
            }} style={{
              textAlign: 'left', padding: '12px 14px', borderRadius: 12,
              border: `1px solid ${isSelected ? urgencyColor + '60' : '#1c1c1c'}`,
              background: isSelected ? urgencyColor + '10' : '#0d0d0d',
              cursor: 'pointer', transition: 'all 0.2s',
            }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{s.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#fff' : '#ccc', marginBottom: 3 }}>
                    {s.title}
                  </div>
                  <div style={{ fontSize: 10, color: '#666', lineHeight: 1.4 }}>{s.situation}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                      background: urgencyColor + '20', color: urgencyColor, textTransform: 'uppercase',
                    }}>{s.urgency}</span>
                    <span style={{ fontSize: 9, color: '#444' }}>{CAT_ICONS[s.category]} {s.category}</span>
                  </div>
                </div>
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
            <div style={{ fontSize: 40 }}>🎮</div>
            <div style={{ fontSize: 14 }}>Choose a match scenario</div>
            <div style={{ fontSize: 12, color: '#444', maxWidth: 240, lineHeight: 1.6 }}>
              These are real-time tactical adjustments for specific match situations
            </div>
          </div>
        )}
        {plan && (() => {
          const urgencyColor = URGENCY_COLORS[plan.urgency] || '#888';
          return (
            <div style={{
              background: '#0d0d0d', border: `1px solid ${urgencyColor}30`,
              borderRadius: 16, overflow: 'hidden',
            }}>
              {/* Hero */}
              <div style={{
                padding: '20px 22px',
                background: `linear-gradient(135deg, ${urgencyColor}15, #0d0d0d)`,
                borderBottom: `1px solid ${urgencyColor}20`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <span style={{ fontSize: 32 }}>{plan.emoji}</span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#fff' }}>{plan.title}</h3>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 3 }}>
                      {CAT_ICONS[plan.category]} {plan.category} · Urgency:{' '}
                      <span style={{ color: urgencyColor, fontWeight: 700, textTransform: 'uppercase' }}>{plan.urgency}</span>
                    </div>
                  </div>
                </div>
                <div style={{
                  background: urgencyColor + '15', border: `1px solid ${urgencyColor}30`,
                  borderRadius: 8, padding: '8px 12px',
                  fontSize: 12, color: '#ccc', fontStyle: 'italic',
                }}>
                  📍 Situation: {plan.situation}
                </div>
              </div>

              {/* Inline Video Preview */}
              {previewVideo && previewVideo.url && (
                <div style={{ padding: '0', background: '#000', borderBottom: `1px solid ${urgencyColor}20`, position: 'relative' }}>
                  <button 
                    onClick={() => useStore.getState().setPreviewVideo(null)}
                    style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', zIndex: 10 }}
                  >✕</button>
                  <video 
                    src={previewVideo.url} 
                    controls autoPlay loop 
                    style={{ width: '100%', display: 'block', maxHeight: 200, objectFit: 'contain' }}
                  />
                  <div style={{ padding: '8px', textAlign: 'center', background: '#0a0a0a', fontSize: 10 }}>
                    <a href={previewVideo.url} download={previewVideo.filename || 'tactical_replay.webm'} style={{ color: urgencyColor, textDecoration: 'none', fontWeight: 700 }}>
                      ⬇ Download Video
                    </a>
                  </div>
                </div>
              )}

              <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Tactical Adjustments */}
                <div>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>🔧 Tactical Adjustments</div>
                  {plan.adjustments.map((adj, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 10, padding: '7px 10px', borderRadius: 8,
                      background: '#111', marginBottom: 5, fontSize: 12, color: '#ccc', lineHeight: 1.5,
                    }}>
                      <span style={{ color: urgencyColor, fontWeight: 800, flexShrink: 0 }}>{i + 1}.</span>
                      <span>{adj}</span>
                    </div>
                  ))}
                </div>

                {/* Sub changes */}
                <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 6 }}>🔄 SUBSTITUTION STRATEGY</div>
                  <p style={{ margin: 0, fontSize: 12, color: '#bbb', lineHeight: 1.6 }}>{plan.subChanges}</p>
                </div>

                {/* Pressing note */}
                <div style={{ background: '#111', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: '#555', fontWeight: 700, marginBottom: 6 }}>⚡ PRESSING NOTE</div>
                  <p style={{ margin: 0, fontSize: 12, color: '#bbb', lineHeight: 1.6 }}>{plan.pressingNote}</p>
                </div>

                {/* Scenario Replay */}
                {plan.playbackFrames && (
                  <div style={{
                    background: '#111', borderRadius: 12, padding: '16px', border: `1px solid ${urgencyColor}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>🎥 Scenario Replay</div>
                      <div style={{ fontSize: 11, color: '#888' }}>Visualize this shift on the board</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button 
                        onClick={() => useStore.getState().previewAnimation(plan.playbackFrames)}
                        style={{
                          padding: '8px 16px', borderRadius: 8, border: `1px solid ${urgencyColor}40`,
                          background: 'transparent', color: urgencyColor, fontSize: 11, fontWeight: 700, cursor: 'pointer'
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

                {/* Warning box */}
                <div style={{
                  background: '#f59e0b08', border: '1px solid #f59e0b25',
                  borderRadius: 10, padding: '12px 14px',
                }}>
                  <div style={{ fontSize: 10, color: '#f59e0b', fontWeight: 700, marginBottom: 6 }}>⚠️ COACHING NOTE</div>
                  <p style={{ margin: 0, fontSize: 12, color: '#c4a400', lineHeight: 1.6 }}>{plan.warning}</p>
                </div>

                {/* Apply button */}
                <button onClick={() => {
                  onApply(plan);
                  useStore.getState().addToClipboard({ ...plan, type: 'scenario' });
                  if (plan.formation) useStore.getState().setFormation(plan.formation);
                }} style={{
                  width: '100%', padding: '13px 0', borderRadius: 10, border: 'none',
                  background: `linear-gradient(135deg, ${urgencyColor}, ${urgencyColor}aa)`,
                  color: '#000', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  transition: 'opacity 0.2s',
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                  {plan.emoji} Apply This Scenario
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
