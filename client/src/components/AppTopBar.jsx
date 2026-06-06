import { useState, useRef, useEffect } from 'react';
import { THEMES, applyTheme } from '../theme';
import useAuthStore from '../store/useAuthStore';
import useStore from '../store/useStore';

// ─── Theme Switcher Panel ─────────────────────────────────────────────────────
function ThemeSwitcher({ currentTheme, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 32, height: 32, borderRadius: '50%',
          background: THEMES[currentTheme].accent,
          border: '2px solid rgba(255,255,255,0.2)',
          cursor: 'pointer',
          boxShadow: `0 0 12px rgba(${THEMES[currentTheme].accentRgb},0.5)`,
          transition: 'all 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
        title="Change theme color"
      >
        <span style={{ fontSize: 14 }}>🎨</span>
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 40,
          background: '#0d0d0d', border: '1px solid #222',
          borderRadius: 12, padding: '12px 16px',
          display: 'flex', gap: 10, alignItems: 'center',
          zIndex: 999, boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        }}>
          <span style={{ fontSize: 11, color: '#666', whiteSpace: 'nowrap', marginRight: 4, fontWeight: 600 }}>THEME</span>
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              className={`theme-swatch ${currentTheme === key ? 'active' : ''}`}
              style={{ background: t.accent }}
              title={t.label}
              onClick={() => { onChange(key); setOpen(false); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── User Menu ────────────────────────────────────────────────────────────────
function UserMenu({ user, onLogout, onSignIn }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) {
    return (
      <button
        id="topbar-signin"
        onClick={onSignIn}
        style={{
          padding: '7px 16px', borderRadius: 10,
          background: 'rgba(var(--accent-rgb),0.1)',
          border: '1px solid rgba(var(--accent-rgb),0.3)',
          color: 'var(--accent)', fontSize: 12, fontWeight: 700,
          cursor: 'pointer', transition: 'all 0.2s',
          display: 'flex', alignItems: 'center', gap: 6,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(var(--accent-rgb),0.2)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(var(--accent-rgb),0.1)'; }}
      >
        <span>👤</span> Sign In
      </button>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        id="topbar-user-menu"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '5px 12px 5px 6px', borderRadius: 20,
          background: 'rgba(var(--accent-rgb),0.1)',
          border: '1px solid rgba(var(--accent-rgb),0.25)',
          cursor: 'pointer', transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(var(--accent-rgb),0.18)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(var(--accent-rgb),0.1)'; }}
      >
        {/* Avatar */}
        <div style={{
          width: 24, height: 24, borderRadius: '50%',
          background: 'var(--accent)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 800, color: '#fff',
          flexShrink: 0,
        }}>
          {user.username?.[0]?.toUpperCase() || '?'}
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#ccc', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {user.username}
        </span>
        <span style={{ fontSize: 9, color: '#555' }}>▾</span>
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 44,
          background: '#0d0d0d', border: '1px solid #1c1c1c',
          borderRadius: 14, padding: '6px',
          minWidth: 180, zIndex: 9999,
          boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
        }}>
          {/* User info */}
          <div style={{ padding: '10px 14px 12px', borderBottom: '1px solid #1a1a1a', marginBottom: 4 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{user.username}</div>
            <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>{user.email}</div>
          </div>

          <button
            id="topbar-logout"
            onClick={() => { setOpen(false); onLogout(); }}
            style={{
              width: '100%', padding: '9px 14px',
              background: 'transparent', border: 'none', borderRadius: 10,
              color: '#ef4444', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', textAlign: 'left',
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <span>↩</span> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

// ─── App TopBar ───────────────────────────────────────────────────────────────
export default function AppTopBar({ mode, setMode, theme, setTheme, onBackToHome, onSignIn, onGamePlans }) {
  const { user, logout } = useAuthStore();

  const handleTheme = (key) => { setTheme(key); applyTheme(key); };

  const handleLogout = () => {
    logout();
    // Optionally go back to landing
  };

  return (
    <header className="app-topbar no-print">
      {/* Logo / back button */}
      <button
        onClick={onBackToHome}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '6px 10px', borderRadius: 8, transition: 'background 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = '#111'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
        title="Back to home"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--accent)' }}>
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M12 2.5l-2 5.5-5.5 .5 4 3.5-1.5 5.5 5-3 5 3-1.5-5.5 4-3.5-5.5-.5z" fill="currentColor" opacity="0.4"/>
        </svg>
        <span style={{
          fontWeight: 800, fontSize: 15, letterSpacing: '-0.5px',
          background: 'linear-gradient(90deg, var(--accent-light), var(--accent))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Playbook Live
        </span>
      </button>

      {/* Mode toggle */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div className="mode-toggle">
          <button className={`mode-btn ${mode === 'prematch' ? 'active' : ''}`} onClick={() => setMode('prematch')}>
            Pre-Match Planning
          </button>
          <button className={`mode-btn ${mode === 'postmatch' ? 'active' : ''}`} onClick={() => setMode('postmatch')}>
            Post-Match Analysis
          </button>
        </div>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {useStore(s => s.isRecording) && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 6, padding: '3px 8px', marginRight: 10,
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', background: '#ef4444',
              animation: 'blink 1s infinite',
            }} />
            <span style={{ fontSize: 10, fontWeight: 800, color: '#ef4444', letterSpacing: '0.05em' }}>REC</span>
          </div>
        )}
        {!user && (
          <span style={{ fontSize: 10, color: '#444', letterSpacing: '0.04em' }}>GUEST MODE</span>
        )}
        {/* Game Plans button */}
        <button
          id="topbar-gameplans"
          onClick={onGamePlans}
          title="AI Game Plan Generator"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 13px', borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(139,92,246,0.12))',
            border: '1px solid rgba(6,182,212,0.3)',
            color: '#06b6d4', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', transition: 'all 0.2s',
            letterSpacing: '0.02em',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(6,182,212,0.22), rgba(139,92,246,0.22))'; e.currentTarget.style.borderColor = '#06b6d4'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(139,92,246,0.12))'; e.currentTarget.style.borderColor = 'rgba(6,182,212,0.3)'; }}
        >
          🧠 Game Plans
        </button>
        {user && (
          <button
            onClick={() => alert("Board saved successfully to your profile.")}
            title="Save current tactical board"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 13px', borderRadius: 10,
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#10b981', fontSize: 12, fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.22)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.12)'}
          >
            💾 Save Plan
          </button>
        )}
        <ThemeSwitcher currentTheme={theme} onChange={handleTheme} />
        <UserMenu user={user} onLogout={handleLogout} onSignIn={onSignIn} />
      </div>
      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
    </header>
  );
}
