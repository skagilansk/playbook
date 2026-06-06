import { useState, useEffect } from 'react';
import useStore    from './store/useStore';
import useAuthStore from './store/useAuthStore';
import AppTopBar   from './components/AppTopBar';
import LandingPage from './components/LandingPage';
import PreMatchView  from './components/PreMatch/PreMatchView';
import PostMatchView from './components/PostMatch/PostMatchView';
import AuthModal   from './components/Auth/AuthModal';
import GamePlanModal from './components/GamePlans/GamePlanModal';
import { applyTheme, DEFAULT_THEME } from './theme';

export default function App() {
  const { mode, setMode }            = useStore();
  const { user }                     = useAuthStore();
  const [view, setView]              = useState('landing'); // 'landing' | 'app'
  const [theme, setTheme]            = useState(DEFAULT_THEME);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showGamePlan,  setShowGamePlan]  = useState(false);

  // Apply default theme on mount
  useEffect(() => { applyTheme(DEFAULT_THEME); }, []);

  // When the user lands on the app view and isn't logged in, gently
  // prompt them to sign in (non-blocking — they can dismiss as guest)
  useEffect(() => {
    if (view === 'app' && !user) {
      // Small delay so the view renders first
      const t = setTimeout(() => setShowAuthModal(true), 400);
      return () => clearTimeout(t);
    }
  }, [view, user]);

  if (view === 'landing') {
    return (
      <>
        <LandingPage
          onLaunch={() => setView('app')}
          theme={theme}
          setTheme={setTheme}
          onSignIn={() => setShowAuthModal(true)}
        />
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onGuest={() => setShowAuthModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="app-view">
      <AppTopBar
        mode={mode}
        setMode={setMode}
        theme={theme}
        setTheme={setTheme}
        onBackToHome={() => setView('landing')}
        onSignIn={() => setShowAuthModal(true)}
        onGamePlans={() => setShowGamePlan(true)}
      />

      <main style={{ flex: 1, overflow: 'hidden' }}>
        <div className={mode === 'prematch'  ? 'h-full view-active' : 'hidden'}>
          <PreMatchView />
        </div>
        <div className={mode === 'postmatch' ? 'h-full view-active' : 'hidden'}>
          <PostMatchView />
        </div>
      </main>

      {/* Auth modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onGuest={() => setShowAuthModal(false)}
        />
      )}

      {/* Game Plan modal */}
      {showGamePlan && (
        <GamePlanModal onClose={() => setShowGamePlan(false)} />
      )}
    </div>
  );
}
