import { useState, useEffect } from 'react';
import { THEMES, applyTheme } from '../theme';

// ─── Data ─────────────────────────────────────────────────────────────────────
const features = [
  {
    icon: '🗂️',
    title: 'Tactical Board',
    desc: 'Drag-and-drop players on a full HD football pitch. Build formations, annotate zones, and set roles with precision.',
  },
  {
    icon: '✏️',
    title: 'Drawing Tools',
    desc: 'Annotate runs, passing lanes, and pressing triggers directly on the pitch using arrows, lines, and zones.',
  },
  {
    icon: '📹',
    title: 'Session Playback',
    desc: 'Record your tactical sessions frame-by-frame and play them back to present strategies to your team.',
  },
  {
    icon: '🤖',
    title: 'AI Opponent Scouting',
    desc: 'Powered by Google Gemini — analyse opponent formations, identify key threats, and plan counter-strategies.',
  },
  {
    icon: '📊',
    title: 'Post-Match Analysis',
    desc: 'Deep-dive into match data, player ratings, key moments, and heat maps to evaluate team performance.',
  },
  {
    icon: '🔄',
    title: 'Formation Presets',
    desc: 'Switch instantly between 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, and more with intelligent player repositioning.',
  },
];

const workflow = [
  {
    step: '01',
    title: 'Set Your Formation',
    desc: 'Choose from professional formation presets or drag players to custom positions. Assign roles, responsibilities, and tactical notes to each player.',
  },
  {
    step: '02',
    title: 'Scout Your Opponent',
    desc: 'Input the opponent team name and let our Gemini-powered AI generate scouting reports, predicted formations, and key player threats automatically.',
  },
  {
    step: '03',
    title: 'Annotate & Record',
    desc: 'Draw movement paths, pressing zones, and set-piece routines. Record your session and create a playback for the team briefing.',
  },
  {
    step: '04',
    title: 'Analyse Post-Match',
    desc: 'After the match, search for the result and get AI-generated insights — player ratings, key moments, stats comparison, and tactical lessons.',
  },
];

const stats = [
  { value: '10+', label: 'Formations Built In' },
  { value: 'AI', label: 'Powered Scouting' },
  { value: '60fps', label: 'Playback Engine' },
  { value: '∞', label: 'Tactical Possibilities' },
];

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav({ theme, setTheme, onLaunch, onSignIn }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = document.getElementById('landing-scroll');
    if (!el) return;
    const handler = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: scrolled ? 'rgba(0,0,0,0.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid #111' : '1px solid transparent',
      transition: 'all 0.3s ease',
      padding: '0 5%',
      height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 34, height: 34,
          background: 'rgba(var(--accent-rgb),0.15)',
          border: '1px solid rgba(var(--accent-rgb),0.4)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>⚽</div>
        <span style={{
          fontWeight: 800, fontSize: 17, letterSpacing: '-0.5px',
          background: 'linear-gradient(90deg, #fff 40%, var(--accent-light))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Playbook Live</span>
      </div>

      {/* Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        {['Features', 'Workflow', 'About'].map((l) => (
          <a key={l} href={`#${l.toLowerCase()}`} className="nav-link">{l}</a>
        ))}
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Theme swatches */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              className={`theme-swatch ${theme === key ? 'active' : ''}`}
              style={{ background: t.accent, width: 18, height: 18 }}
              title={t.label}
              onClick={() => { setTheme(key); applyTheme(key); }}
            />
          ))}
        </div>
        <button
          id="nav-signin"
          onClick={onSignIn}
          style={{
            padding: '8px 18px', fontSize: 13, fontWeight: 600,
            background: 'transparent', border: '1px solid #222',
            borderRadius: 10, color: '#888', cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#444'; e.currentTarget.style.color = '#ddd'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#222'; e.currentTarget.style.color = '#888'; }}
        >
          Sign In
        </button>
        <button className="cta-button" onClick={onLaunch} style={{ padding: '9px 20px', fontSize: 13 }}>
          Launch App →
        </button>
      </div>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ onLaunch, onSignIn }) {
  return (
    <section style={{
      minHeight: '90vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center',
      padding: '80px 5% 60px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow balls */}
      <div className="hero-glow" style={{ top: '10%', left: '20%', opacity: 0.7 }} />
      <div className="hero-glow" style={{ bottom: '-10%', right: '15%', opacity: 0.5, width: 400, height: 400 }} />
      {/* Grid lines */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 780 }}>
        {/* Pill */}
        <div className="section-pill fade-up fade-up-1" style={{ marginBottom: 28 }}>
          <span className="dot" />
          AI-Powered Tactical Analysis
        </div>

        {/* Headline */}
        <h1 className="fade-up fade-up-2" style={{
          fontSize: 'clamp(42px, 6vw, 76px)',
          fontWeight: 900,
          letterSpacing: '-3px',
          lineHeight: 1.05,
          marginBottom: 24,
          color: '#fff',
        }}>
          Coach Smarter.{' '}
          <span style={{
            background: 'linear-gradient(135deg, var(--accent-light) 0%, var(--accent) 60%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Win More.
          </span>
        </h1>

        {/* Subline */}
        <p className="fade-up fade-up-3" style={{
          fontSize: 18, color: '#888', lineHeight: 1.7,
          maxWidth: 560, margin: '0 auto 40px',
        }}>
          The professional tactical board for football coaches. Plan formations, scout opponents with AI, record sessions, and analyse performance — all in one place.
        </p>

        {/* CTAs */}
        <div className="fade-up fade-up-4" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="cta-button" onClick={onLaunch} style={{ fontSize: 15, padding: '14px 36px' }}>
            🚀 Open Tactical Board
          </button>
          <button
            onClick={onSignIn}
            className="outline-button"
            style={{ fontSize: 15, padding: '14px 36px', background: 'none', border: '1px solid #333', borderRadius: 14, color: '#888', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#555'; e.currentTarget.style.color = '#ccc'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#333'; e.currentTarget.style.color = '#888'; }}
          >
            👤 Create Account
          </button>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', gap: 0,
          justifyContent: 'center',
          marginTop: 64,
          borderTop: '1px solid #111',
          paddingTop: 40,
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              padding: '0 40px',
              borderRight: i < stats.length - 1 ? '1px solid #111' : 'none',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: 32, fontWeight: 900, letterSpacing: '-1px',
                color: 'var(--accent)',
                lineHeight: 1,
              }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 6, fontWeight: 600, letterSpacing: '0.04em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  return (
    <section id="features" style={{ padding: '100px 5%' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div className="section-pill" style={{ marginBottom: 20 }}>
            <span className="dot" />
            Everything You Need
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: '#fff', letterSpacing: '-1.5px' }}>
            Built for the Modern Coach
          </h2>
          <p style={{ color: '#666', fontSize: 16, marginTop: 14, maxWidth: 500, margin: '14px auto 0' }}>
            Professional-grade tools that used to require expensive software, now in your browser.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 16,
        }}>
          {features.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: '#666', lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pitch Preview ─────────────────────────────────────────────────────────────
function PitchPreview({ onLaunch }) {
  return (
    <section style={{ padding: '60px 5%' }}>
      <div className="section-divider" style={{ marginBottom: 60 }} />
      <div style={{
        maxWidth: 1100, margin: '0 auto',
        background: '#050505',
        border: '1px solid #1a1a1a',
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
      }}>
        {/* Top bar mock */}
        <div style={{
          height: 48,
          background: '#080808',
          borderBottom: '1px solid #111',
          display: 'flex', alignItems: 'center', padding: '0 20px', gap: 8,
        }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#3a3a3a' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#3a3a3a' }} />
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#3a3a3a' }} />
          <span style={{ marginLeft: 16, fontSize: 12, color: '#444', fontWeight: 600 }}>Playbook Live — Tactical Board</span>
        </div>

        {/* Pitch preview SVG */}
        <div style={{ position: 'relative', padding: '40px' }}>
          <svg viewBox="0 0 600 420" style={{ width: '100%', borderRadius: 16, display: 'block' }}>
            {/* Background */}
            <rect width="600" height="420" fill="#0d1a0f" rx="12" />
            {/* Pitch stripes */}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={30 + i * 67.5} y={20} width={67.5} height={380} fill={i % 2 === 0 ? '#1a6b2f' : '#1d7a35'} />
            ))}
            {/* Pitch boundary */}
            <rect x={30} y={20} width={540} height={380} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" rx="2" />
            {/* Halfway line */}
            <line x1={30} y1={210} x2={570} y2={210} stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            {/* Center circle */}
            <circle cx={300} cy={210} r={50} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <circle cx={300} cy={210} r={3} fill="rgba(255,255,255,0.5)" />
            {/* Top penalty area */}
            <rect x={165} y={20} width={270} height={75} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            {/* Bottom penalty area */}
            <rect x={165} y={325} width={270} height={75} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            {/* Goals */}
            <rect x={255} y={8} width={90} height={14} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <rect x={255} y={398} width={90} height={14} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />

            {/* Player tokens - blue team (our squad) */}
            {[
              [300, 370], // GK
              [480, 310], [390, 330], [210, 330], [120, 310], // Defenders
              [300, 250], [200, 240], [400, 240], // Midfielders
              [150, 150], [450, 150], // Wingers
              [300, 100], // Striker
            ].map(([x, y], i) => (
              <g key={`blue-${i}`}>
                <circle cx={x} cy={y} r={14} fill="rgba(var(--accent-rgb),0.85)" stroke="white" strokeWidth={1.5}
                  style={{ filter: 'drop-shadow(0 2px 6px rgba(var(--accent-rgb),0.6))' }} />
                <text x={x} y={y + 4} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">
                  {['GK','RB','CB','CB','LB','CM','CM','CAM','LW','RW','ST'][i]}
                </text>
              </g>
            ))}

            {/* Opponent tokens - grey */}
            {[
              [300, 50],
              [480, 110], [390, 90], [210, 90], [120, 110],
              [300, 170], [200, 175], [400, 175],
              [150, 270], [450, 270],
              [300, 310],
            ].map(([x, y], i) => (
              <g key={`opp-${i}`}>
                <circle cx={x} cy={y} r={13} fill="#222" stroke="#555" strokeWidth={1.5} />
                <text x={x} y={y + 4} textAnchor="middle" fill="#999" fontSize="9" fontWeight="bold">
                  {['GK','RB','CB','CB','LB','CM','CM','CAM','LW','RW','ST'][i]}
                </text>
              </g>
            ))}

            {/* Drawing arrow example */}
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="6" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="rgba(var(--accent-rgb),0.8)" />
              </marker>
            </defs>
            <path d="M 300 100 Q 400 80 450 150" stroke="rgba(var(--accent-rgb),0.7)" strokeWidth="2"
              fill="none" strokeDasharray="none" markerEnd="url(#arrowhead)" />
            <path d="M 300 250 Q 200 210 150 150" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
              fill="none" strokeDasharray="5,4" markerEnd="url(#arrowhead)" />
          </svg>

          {/* CTA overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,5,5,0.8) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 16,
          }}>
            <button className="cta-button accent-shadow" onClick={onLaunch} style={{
              fontSize: 16, padding: '16px 40px',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span>⚽</span> Open Live Tactical Board
            </button>
          </div>
        </div>
      </div>
      <div className="section-divider" style={{ marginTop: 60 }} />
    </section>
  );
}

// ─── Workflow ─────────────────────────────────────────────────────────────────
function Workflow() {
  return (
    <section id="workflow" style={{ padding: '100px 5%' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div className="section-pill" style={{ marginBottom: 20 }}>
            <span className="dot" />
            How It Works
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: '#fff', letterSpacing: '-1.5px' }}>
            Your Workflow, Streamlined
          </h2>
          <p style={{ color: '#666', fontSize: 16, marginTop: 14 }}>
            From pre-match preparation to post-match review — all in one seamless flow.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {workflow.map((w, i) => (
            <div key={i} className="workflow-step">
              <div className="step-number">{w.step}</div>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 8 }}>{w.title}</h3>
                <p style={{ fontSize: 14, color: '#666', lineHeight: 1.7 }}>{w.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── About / Footer ────────────────────────────────────────────────────────────
function About({ onLaunch }) {
  return (
    <section id="about" style={{ padding: '100px 5% 80px' }}>
      <div className="section-divider" style={{ marginBottom: 80 }} />
      <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
        <div className="section-pill" style={{ marginBottom: 24 }}>
          <span className="dot" />
          Ready to Start?
        </div>
        <h2 style={{ fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 900, letterSpacing: '-2px', color: '#fff', lineHeight: 1.1, marginBottom: 20 }}>
          Elevate Your{' '}
          <span style={{
            background: 'linear-gradient(135deg, var(--accent-light), var(--accent))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Tactics Today</span>
        </h2>
        <p style={{ color: '#666', fontSize: 16, lineHeight: 1.7, marginBottom: 40, maxWidth: 480, margin: '0 auto 40px' }}>
          Create a free account to save your squads, tactical plans, and match analyses across sessions — or jump in as a guest instantly.
        </p>
        <button className="cta-button accent-glow" onClick={onLaunch} style={{ fontSize: 16, padding: '16px 44px' }}>
          🚀 Launch Playbook Live
        </button>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: 100,
        paddingTop: 32,
        borderTop: '1px solid #111',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16,
        maxWidth: 1100, margin: '100px auto 0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>⚽</span>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#fff' }}>Playbook Live</span>
        </div>
        <span style={{ fontSize: 12, color: '#444' }}>
          Tactical intelligence for the modern coach · v1.0
        </span>
      </div>
    </section>
  );
}

// ─── Landing Page Root ────────────────────────────────────────────────────────
export default function LandingPage({ onLaunch, theme, setTheme, onSignIn }) {
  return (
    <div id="landing-scroll" className="landing-body" style={{ background: '#000' }}>
      <Nav theme={theme} setTheme={setTheme} onLaunch={onLaunch} onSignIn={onSignIn} />
      <Hero onLaunch={onLaunch} onSignIn={onSignIn} />
      <Features />
      <PitchPreview onLaunch={onLaunch} />
      <Workflow />
      <About onLaunch={onLaunch} />
    </div>
  );
}
