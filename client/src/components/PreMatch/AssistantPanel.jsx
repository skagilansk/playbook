/**
 * AssistantPanel.jsx — AI Assistant Manager advice panel
 */
import { useEffect, useState } from 'react';
import useStore from '../../store/useStore';

export default function AssistantPanel() {
  const { assistantAdvice, generateAssistantAdvice, intensity, setIntensity } = useStore();
  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    setLoading(true);
    await generateAssistantAdvice();
    setLoading(false);
  };

  useEffect(() => {
    // Auto-generate advice on first mount if null
    if (!assistantAdvice) handleRefresh();
  }, []);

  return (
    <div style={{
      position: 'fixed', right: 24, top: 100, width: 280,
      background: 'rgba(13,13,13,0.9)', backdropFilter: 'blur(16px)',
      border: '1px solid #1c1c1c', borderRadius: 20, padding: '20px 0',
      boxShadow: '0 24px 60px rgba(0,0,0,0.6)', zIndex: 100,
      animation: 'fadeInRight 0.4s ease',
    }}>
      {/* Header */}
      <div style={{ padding: '0 20px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: '#fff', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Assistant Manager</h3>
          <p style={{ fontSize: 10, color: '#555', margin: '4px 0 0' }}>Match Day Intelligence</p>
        </div>
        <button 
          onClick={handleRefresh}
          disabled={loading}
          style={{ 
            background: 'none', border: 'none', cursor: 'pointer', fontSize: 16,
            opacity: loading ? 0.3 : 1, transition: 'transform 0.3s'
          }}
          className={loading ? 'animate-spin' : ''}
        >🔄</button>
      </div>

      {/* Intensity Selector */}
      <div style={{ padding: '0 20px 20px', borderBottom: '1px solid #1c1c1c' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Low', 'Medium', 'High'].map(lev => (
            <button
              key={lev}
              onClick={() => setIntensity(lev)}
              style={{
                flex: 1, padding: '6px 0', fontSize: 10, fontWeight: 700,
                borderRadius: 8, border: 'none', cursor: 'pointer',
                background: intensity === lev ? 'var(--accent)' : '#1a1a1a',
                color: intensity === lev ? '#fff' : '#555',
                transition: 'all 0.2s',
              }}
            >
              {lev}
            </button>
          ))}
        </div>
        <p style={{ fontSize: 9, color: '#444', marginTop: 8, textAlign: 'center' }}>Workload Intensity</p>
      </div>

      {/* Advice List */}
      <div style={{ padding: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {!assistantAdvice && loading ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="animate-pulse" style={{ fontSize: 24 }}>🧠</div>
            <p style={{ fontSize: 11, color: '#444', marginTop: 10 }}>Analyzing match state...</p>
          </div>
        ) : assistantAdvice?.map((note, i) => (
          <div key={i} style={{
            padding: '12px 14px', background: '#111', borderRadius: 12,
            borderLeft: `3px solid ${getUrgencyColor(note.urgency)}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 12 }}>{getTypeEmoji(note.type)}</span>
              <span style={{ fontSize: 9, fontWeight: 800, color: '#444', textTransform: 'uppercase' }}>{note.type}</span>
            </div>
            <p style={{ fontSize: 11, color: '#ddd', lineHeight: 1.5, margin: 0 }}>{note.text}</p>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fadeInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}

function getUrgencyColor(u) {
  if (u === 'high') return '#ef4444';
  if (u === 'med')  return '#f59e0b';
  return '#10b981';
}

function getTypeEmoji(t) {
  if (t === 'tactical') return '📊';
  if (t === 'workload') return '🔥';
  return '🔄';
}
