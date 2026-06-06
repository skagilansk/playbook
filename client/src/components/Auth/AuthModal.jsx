/**
 * AuthModal.jsx
 *
 * Login / Register modal overlay.
 * Works whether or not the DB is online:
 *   - If DB is online → creates/verifies account, returns JWT
 *   - If DB is offline → shows a friendly message and offers guest mode
 */
import { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import { authApi }  from '../../lib/api';

export default function AuthModal({ onClose, onGuest }) {
  const { setAuth } = useAuthStore();
  const [tab, setTab]         = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // Form state
  const [username, setUsername] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  const reset = () => { setError(''); setUsername(''); setEmail(''); setPassword(''); };

  const switchTab = (t) => { setTab(t); reset(); };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let data;
      if (tab === 'login') {
        data = await authApi.login(email, password);
      } else {
        if (!username.trim()) { setError('Username is required'); setLoading(false); return; }
        data = await authApi.register(username.trim(), email, password);
      }
      if (!data) throw new Error('Database is currently offline. Please try guest mode.');
      setAuth({ user: data.user, token: data.token });
      onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Card */}
      <div style={{
        background: '#0a0a0a',
        border: '1px solid #1c1c1c',
        borderRadius: 20,
        width: '100%', maxWidth: 420,
        overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.8)',
        animation: 'slideUp 0.25s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '28px 32px 0',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{
                width: 32, height: 32,
                background: 'rgba(var(--accent-rgb),0.15)',
                border: '1px solid rgba(var(--accent-rgb),0.3)',
                borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>⚽</div>
              <span style={{ fontWeight: 800, fontSize: 15, color: '#fff' }}>Playbook Live</span>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px', margin: 0 }}>
              {tab === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
            <p style={{ fontSize: 13, color: '#555', marginTop: 6 }}>
              {tab === 'login'
                ? 'Sign in to access your squads and plans.'
                : 'Join to save your tactical plans across sessions.'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ color: '#555', background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 4, flexShrink: 0 }}
          >✕</button>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', margin: '20px 32px 0', background: '#111', borderRadius: 10, padding: 4 }}>
          {['login', 'register'].map((t) => (
            <button key={t}
              onClick={() => switchTab(t)}
              style={{
                flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                background: tab === t ? 'var(--accent)' : 'transparent',
                color: tab === t ? '#fff' : '#555',
                fontWeight: 700, fontSize: 13, transition: 'all 0.2s',
              }}
            >
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px 32px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'register' && (
            <div>
              <label style={labelStyle}>Username</label>
              <input
                id="auth-username"
                value={username} onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. coach_alex"
                required style={inputStyle}
                onFocus={focusIn} onBlur={focusOut}
              />
            </div>
          )}

          <div>
            <label style={labelStyle}>Email</label>
            <input
              id="auth-email"
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required style={inputStyle}
              onFocus={focusIn} onBlur={focusOut}
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input
              id="auth-password"
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={tab === 'register' ? 'Min 6 characters' : '••••••••'}
              required minLength={tab === 'register' ? 6 : undefined}
              style={inputStyle}
              onFocus={focusIn} onBlur={focusOut}
            />
          </div>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 10,
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
              fontSize: 13, color: '#f87171',
            }}>
              {error}
            </div>
          )}

          <button
            id="auth-submit"
            type="submit" disabled={loading}
            style={{
              padding: '12px 0', borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? '#222' : 'var(--accent)',
              color: '#fff', fontWeight: 700, fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'all 0.2s', opacity: loading ? 0.7 : 1,
              marginTop: 2,
            }}
          >
            {loading ? (
              <>
                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                {tab === 'login' ? 'Signing in…' : 'Creating account…'}
              </>
            ) : (
              tab === 'login' ? '→ Sign In' : '→ Create Account'
            )}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 1, background: '#1c1c1c' }} />
            <span style={{ fontSize: 11, color: '#444' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#1c1c1c' }} />
          </div>

          {/* Guest mode */}
          <button
            id="auth-guest"
            type="button"
            onClick={() => { onGuest(); onClose(); }}
            style={{
              padding: '11px 0', borderRadius: 12,
              background: 'transparent', border: '1px solid #1c1c1c',
              color: '#555', fontWeight: 600, fontSize: 13,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.target.style.borderColor = '#333'; e.target.style.color = '#888'; }}
            onMouseLeave={(e) => { e.target.style.borderColor = '#1c1c1c'; e.target.style.color = '#555'; }}
          >
            Continue as Guest (data not saved)
          </button>
        </form>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ── Style helpers ──────────────────────────────────────────────────────────────

const labelStyle = {
  display: 'block', fontSize: 12, fontWeight: 600,
  color: '#666', marginBottom: 6, letterSpacing: '0.02em',
};

const inputStyle = {
  width: '100%', padding: '10px 14px',
  background: '#111', border: '1px solid #1c1c1c',
  borderRadius: 10, color: '#fff', fontSize: 14,
  outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.2s',
};

const focusIn  = (e) => { e.target.style.borderColor = 'var(--accent)'; };
const focusOut = (e) => { e.target.style.borderColor = '#1c1c1c'; };
