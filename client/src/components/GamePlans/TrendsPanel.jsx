/**
 * TrendsPanel.jsx — Display our team's recent form and trends
 */
import { useState } from 'react';

const RESULT_COLORS = { W: '#22c55e', D: '#f59e0b', L: '#ef4444' };

export default function TrendsPanel({ ourTeamName, form }) {
  if (!form || form.length === 0) {
    return (
      <div style={{ padding: '10px 0', textAlign: 'center', color: '#444', fontSize: 11 }}>
        No recent match data found for {ourTeamName || 'your team'}.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 9, color: '#555', fontWeight: 700, textTransform: 'uppercase' }}>Our Recent Form</div>
        <div style={{ display: 'flex', gap: 4 }}>
          {form.map((m, i) => (
            <div key={i} style={{
              width: 20, height: 20, borderRadius: 4,
              background: (RESULT_COLORS[m.result] || '#333') + '20',
              border: `1px solid ${RESULT_COLORS[m.result] || '#333'}40`,
              color: RESULT_COLORS[m.result] || '#888',
              fontSize: 9, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {m.result || '?'}
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: '#111', borderRadius: 10, padding: '10px 12px' }}>
        {form.slice(0, 3).map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: i < 2 ? 6 : 0 }}>
            <span style={{ fontSize: 11, color: '#aaa' }}>{m.home} vs {m.away}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#ddd' }}>{m.score}</span>
          </div>
        ))}
      </div>

      <div style={{
        fontSize: 10, color: '#666', fontStyle: 'italic',
        background: '#0a0a0a', border: '1px solid #1c1c1c',
        padding: '6px 10px', borderRadius: 8
      }}>
        💡 These trends will be used to improvise and adapt the AI game plans to your current momentum.
      </div>
    </div>
  );
}
