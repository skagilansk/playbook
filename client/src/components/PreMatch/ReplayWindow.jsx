/**
 * ReplayWindow.jsx — Small PiP-style window for tactical video playback
 */
import { useState } from 'react';

export default function ReplayWindow({ data, onClose }) {
  if (!data || !data.url) return null;
  const { url, filename } = data;

  return (
    <div style={{
      position: 'fixed', bottom: 100, right: 30, width: 320,
      background: '#0a0a0a', border: '1px solid #1c1c1c', borderRadius: 16,
      overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', zIndex: 1000,
      animation: 'slideIn 0.3s ease-out'
    }}>
      <div style={{
        padding: '10px 14px', background: '#111', display: 'flex', 
        justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1c1c1c'
      }}>
        <span style={{ fontSize: 10, fontWeight: 800, color: '#666', textTransform: 'uppercase' }}>🎥 Tactical Preview</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer' }}>✕</button>
      </div>
      <video 
        src={url} 
        controls 
        autoPlay 
        loop 
        style={{ width: '100%', display: 'block' }} 
      />
      <div style={{ padding: '10px 14px', background: '#0a0a0a', textAlign: 'center' }}>
        <a href={url} download={filename || 'tactical_replay.mp4'} style={{
          fontSize: 11, color: 'var(--accent)', textDecoration: 'none', fontWeight: 700
        }}>⬇ Download High-Res Video</a>
      </div>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
    </div>
  );
}
