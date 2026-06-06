/**
 * TacticalTabs.jsx — Bottom clipboard bar for active plans
 */
import useStore from '../../store/useStore';

export default function TacticalTabs() {
  const { activePlans, removeFromClipboard, setFormation } = useStore();

  if (activePlans.length === 0) return null;

  return (
    <div style={{
      position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', gap: 10, padding: '10px 14px', background: 'rgba(10,10,10,0.85)',
      backdropFilter: 'blur(12px)', borderRadius: 16, border: '1px solid #1c1c1c',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 100,
    }}>
      {activePlans.map((plan) => {
        const isScenario = plan.type === 'scenario';
        const accent = isScenario ? '#ef4444' : '#06b6d4';
        
        return (
          <div key={plan.id} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px',
            background: '#1a1a1a', border: `1px solid ${accent}40`, borderRadius: 10,
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onClick={() => {
            // Apply formation if it exists
            if (plan.formation) setFormation(plan.formation);
          }}>
            <span style={{ fontSize: 14 }}>{plan.emoji || '📋'}</span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#fff' }}>{plan.title}</span>
              <span style={{ fontSize: 9, color: '#555', textTransform: 'uppercase' }}>{plan.type}</span>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); removeFromClipboard(plan.id); }}
              style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer', fontSize: 14, padding: '0 4px' }}
              onMouseEnter={e => e.target.style.color = '#fff'}
              onMouseLeave={e => e.target.style.color = '#444'}
            >✕</button>
          </div>
        );
      })}
    </div>
  );
}
