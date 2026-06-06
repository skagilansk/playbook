/**
 * GamePlanModal.jsx — 4-tab tactical intelligence hub
 * Tabs: Generate AI | Stock Plans | Scenarios | Saved Plans
 */
import { useState, useEffect } from 'react';
import { gamePlansApi, matchesApi }  from '../../lib/api';
import useStore          from '../../store/useStore';
import useAuthStore      from '../../store/useAuthStore';
import GamePlanCard      from './GamePlanCard';
import GenerateForm      from './GenerateForm';
import StockPlansTab     from './StockPlansTab';
import ScenariosTab      from './ScenariosTab';
import ScoutPanel        from './ScoutPanel';
import TrendsPanel       from './TrendsPanel';
import CustomPlanForm    from './CustomPlanForm';

const TAB = { GENERATE: 'generate', CUSTOM: 'custom', STOCK: 'stock', SCENARIOS: 'scenarios', SAVED: 'saved' };

const TABS = [
  { key: TAB.GENERATE,  icon: '🤖', label: 'AI Generate' },
  { key: TAB.CUSTOM,    icon: '✏️', label: 'Create Plan' },
  { key: TAB.STOCK,     icon: '📚', label: 'Stock Plans' },
  { key: TAB.SCENARIOS, icon: '🎮', label: 'Scenarios'   },
  { key: TAB.SAVED,     icon: '☁️', label: 'My Plans'    },
];

export default function GamePlanModal({ onClose }) {
  const { players, ourTeamName, formation, loadSquadFromAI, setFormation } = useStore();
  const { user } = useAuthStore();

  const [tab,            setTab]            = useState(TAB.GENERATE);
  const [generatedPlans, setGeneratedPlans] = useState([]);
  const [savedPlans,     setSavedPlans]     = useState([]);
  const [isGenerating,   setIsGenerating]   = useState(false);
  const [isLoading,      setIsLoading]      = useState(false);
  const [error,          setError]          = useState(null);
  const [saveStatus,     setSaveStatus]     = useState({});
  const [successBanner,  setSuccessBanner]  = useState('');
  const [scoutData,      setScoutData]      = useState(null);
  const [ourRecentForm,  setOurRecentForm]  = useState([]);
  // Generate form controlled state (shared with scout panel)
  const [opponent,       setOpponent]       = useState('');
  const [competition,    setCompetition]    = useState('');

  useEffect(() => {
    if (user) {
      loadSavedPlans();
      loadOurForm();
    }
  }, [user]);

  const flash = (msg) => { setSuccessBanner(msg); setTimeout(() => setSuccessBanner(''), 4000); };

  const loadOurForm = async () => {
    try {
      const matches = await matchesApi.list();
      if (Array.isArray(matches)) {
        // Map to simpler format for AI
        const form = matches.slice(0, 5).map(m => ({
          home: m.homeTeam || ourTeamName,
          away: m.awayTeam,
          score: m.score,
          result: m.result // W, D, L
        }));
        setOurRecentForm(form);
      }
    } catch (err) {
      console.warn('Could not load our form:', err.message);
    }
  };

  const loadSavedPlans = async () => {
    setIsLoading(true);
    try { setSavedPlans((await gamePlansApi.list()) || []); }
    catch { /* silent */ }
    finally { setIsLoading(false); }
  };

  const handleGenerate = async (formData) => {
    setIsGenerating(true);
    setError(null);
    setGeneratedPlans([]);
    setOpponent(formData.opponent || '');
    setCompetition(formData.competition || '');

    try {
      const payload = {
        ...formData,
        ourTeamName: ourTeamName || 'My Team',
        formation:   formation   || '4-3-3',
        players:     players.filter(p => !p.isSub).slice(0, 11).map(p => ({
          name: p.name, position: p.position, number: p.number,
        })),
        saveToDb: !!user,
        scoutData: scoutData || null,
        ourRecentForm: ourRecentForm || [],
      };

      const result = await gamePlansApi.generate(payload);
      if (!result) { setError('Server unavailable — check GEMINI_API_KEY in .env'); return; }

      const plans = result.plans || [];
      setGeneratedPlans(plans);
      if (user && plans.length > 0) { await loadSavedPlans(); flash(`✓ ${plans.length} plan${plans.length !== 1 ? 's' : ''} generated & saved!`); }
      else flash(`✓ ${plans.length} plan${plans.length !== 1 ? 's' : ''} generated!`);
    } catch (err) {
      setError(err.message || 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCustom = async (customPlanData) => {
    if (!user) { setError('Sign in to save game plans'); return; }
    setIsGenerating(true);
    setError(null);
    try {
      const payload = {
        ...customPlanData,
        ourTeamName: ourTeamName || 'My Team',
        players: players.map(p => ({
          name: p.name,
          position: p.position,
          number: p.number,
          x: p.x,
          y: p.y,
          role: p.role || null,
          isSub: p.isSub || false
        }))
      };
      const saved = await gamePlansApi.save(payload);
      if (saved) {
        setSavedPlans(prev => [saved, ...prev]);
        flash(`✓ "${customPlanData.title}" saved successfully!`);
        setTab(TAB.SAVED); // redirect to My Plans
      } else {
        throw new Error('Save failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to save custom plan');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveSingle = async (plan, idx) => {
    if (!user) { setError('Sign in to save game plans'); return; }
    const key = `gen_${idx}`;
    setSaveStatus(s => ({ ...s, [key]: 'saving' }));
    try {
      const saved = await gamePlansApi.save({ ...plan, ourTeamName: ourTeamName || 'My Team', formation: plan.formation || formation });
      setSaveStatus(s => ({ ...s, [key]: 'saved' }));
      if (saved) setSavedPlans(prev => [saved, ...prev]);
    } catch { setSaveStatus(s => ({ ...s, [key]: 'error' })); }
  };

  const handleActivate = async (id) => {
    try {
      await gamePlansApi.activate(id);
      setSavedPlans(prev => prev.map(p => ({ ...p, isActive: (p._id || p.id) === id })));
      flash('✓ Game plan activated!');
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async (id) => {
    try { await gamePlansApi.delete(id); setSavedPlans(prev => prev.filter(p => (p._id || p.id) !== id)); }
    catch (err) { setError(err.message); }
  };

  const handleLoadToBoard = (plan) => {
    if (plan.players?.length > 0) {
      loadSquadFromAI(plan.players.filter(p => !p.isSub), plan.players.filter(p => p.isSub), plan.formation || formation);
    } else if (plan.formation) {
      setFormation(plan.formation);
    }
    flash(`✓ "${plan.title}" loaded to board!`);
    setTimeout(onClose, 1800);
  };

  const handleSaveStock = async (plan) => {
    if (!user) { setError('Sign in to save plans'); return; }
    try {
      const saved = await gamePlansApi.save({ ...plan, ourTeamName: ourTeamName || 'My Team', formation: plan.formation || formation, tags: [...(plan.tags || []), 'stock'] });
      if (saved) { setSavedPlans(prev => [saved, ...prev]); flash(`✓ "${plan.title}" saved to My Plans!`); }
    } catch (err) { setError(err.message); }
  };

  const handleApplyScenario = (scenario) => {
    flash(`✓ Scenario "${scenario.title}" noted! Adjustments shown below.`);
  };

  const activePlan = savedPlans.find(p => p.isActive);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        width: '100%', maxWidth: 1000, maxHeight: '94vh',
        background: '#080808', border: '1px solid #1c1c1c',
        borderRadius: 22, display: 'flex', flexDirection: 'column',
        overflow: 'hidden', boxShadow: '0 50px 140px rgba(0,0,0,0.9)',
      }}>

        {/* ── Header ── */}
        <div style={{
          padding: '16px 22px', borderBottom: '1px solid #141414',
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'linear-gradient(90deg, #06b6d408, #8b5cf608, transparent)',
          flexShrink: 0,
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>🧠</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Tactical Intelligence Hub
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#444' }}>
              AI-powered game plans · Live scouting · Stock templates · Match scenarios
            </p>
          </div>

          {activePlan && (
            <div style={{
              fontSize: 10, color: '#22c55e', background: '#22c55e10',
              border: '1px solid #22c55e25', borderRadius: 7, padding: '4px 9px', fontWeight: 700,
            }}>● Active: {activePlan.title}</div>
          )}

          {/* Our team context */}
          <div style={{
            display: 'flex', gap: 12, padding: '6px 12px',
            background: '#0d0d0d', border: '1px solid #1c1c1c', borderRadius: 10,
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 8, color: '#444', fontWeight: 700, textTransform: 'uppercase' }}>Team</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#ccc' }}>{ourTeamName || 'My Team'}</div>
            </div>
            <div style={{ width: 1, background: '#1c1c1c' }} />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 8, color: '#444', fontWeight: 700, textTransform: 'uppercase' }}>Formation</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#06b6d4', fontFamily: 'monospace' }}>{formation || '4-3-3'}</div>
            </div>
            {scoutData && (
              <>
                <div style={{ width: 1, background: '#1c1c1c' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 8, color: '#22c55e', fontWeight: 700, textTransform: 'uppercase' }}>Scouted</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#22c55e' }}>✓ {opponent}</div>
                </div>
              </>
            )}
          </div>

          <button onClick={onClose} style={{
            background: '#111', border: '1px solid #222', borderRadius: 8,
            color: '#555', fontSize: 16, width: 34, height: 34,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', flexShrink: 0,
          }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1c1c1c'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#111'; e.currentTarget.style.color = '#555'; }}
          >✕</button>
        </div>

        {/* ── Tabs ── */}
        <div style={{
          display: 'flex', borderBottom: '1px solid #141414',
          padding: '0 22px', flexShrink: 0,
          background: '#050505',
        }}>
          {TABS.map(t => {
            const isActive = tab === t.key;
            const count = t.key === TAB.SAVED ? savedPlans.length : 0;
            return (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding: '11px 16px', background: 'none', border: 'none',
                borderBottom: isActive ? '2px solid #06b6d4' : '2px solid transparent',
                color: isActive ? '#06b6d4' : '#444',
                fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                marginBottom: -1, display: 'flex', alignItems: 'center', gap: 5,
                letterSpacing: '0.01em',
              }}>
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {count > 0 && (
                  <span style={{
                    fontSize: 9, background: '#06b6d425', color: '#06b6d4',
                    padding: '1px 5px', borderRadius: 10, fontWeight: 800,
                  }}>{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Banners ── */}
        {successBanner && (
          <div style={{ padding: '9px 22px', background: '#22c55e10', borderBottom: '1px solid #22c55e20', fontSize: 12, color: '#22c55e', fontWeight: 600, flexShrink: 0 }}>
            {successBanner}
          </div>
        )}
        {error && (
          <div style={{ padding: '9px 22px', background: '#ef444410', borderBottom: '1px solid #ef444430', fontSize: 12, color: '#ef4444', display: 'flex', justifyContent: 'space-between', flexShrink: 0 }}>
            <span>{error}</span>
            <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {/* ── Body ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 22 }}>

          {/* ── GENERATE TAB ── */}
          {tab === TAB.GENERATE && (
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 22, alignItems: 'start' }}>
              {/* Left: Form + Scout */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ background: '#0d0d0d', border: '1px solid #1c1c1c', borderRadius: 14, padding: 18 }}>
                  <GenerateForm
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                    ourTeamName={ourTeamName}
                    formation={formation}
                    onOpponentChange={setOpponent}
                    onCompetitionChange={setCompetition}
                  />
                  {!user && (
                    <div style={{ marginTop: 12, padding: '7px 10px', borderRadius: 8, background: '#f59e0b10', border: '1px solid #f59e0b25', fontSize: 10, color: '#f59e0b' }}>
                      💡 Sign in to auto-save plans to MongoDB
                    </div>
                  )}
                </div>

                {/* Scout panel — live data */}
                <div style={{ background: '#0d0d0d', border: '1px solid #1c1c1c', borderRadius: 14, padding: 18 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    🔍 Live Scout Report
                    {scoutData && <span style={{ fontSize: 9, color: '#22c55e', fontWeight: 700 }}>● READY</span>}
                  </div>
                  <ScoutPanel
                    opponent={opponent}
                    competition={competition}
                    ourTeamName={ourTeamName}
                    onScoutComplete={setScoutData}
                  />
                </div>

                {/* Our Trends panel */}
                <div style={{ background: '#0d0d0d', border: '1px solid #1c1c1c', borderRadius: 14, padding: 18 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    📊 Our Team Performance
                  </div>
                  <TrendsPanel
                    ourTeamName={ourTeamName}
                    form={ourRecentForm}
                  />
                </div>
              </div>

              {/* Right: Generated results */}
              <div>
                {isGenerating && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '70px 0' }}>
                    <div style={{
                      width: 52, height: 52, border: '3px solid #1a1a1a',
                      borderTopColor: '#06b6d4', borderRadius: '50%', animation: 'spin 0.8s linear infinite',
                    }} />
                    <div style={{ fontSize: 14, color: '#888' }}>AI building tactical plans…</div>
                    <div style={{ fontSize: 11, color: '#444' }}>
                      {scoutData ? `Using live scout data for ${opponent}` : 'Analysing squad, formation & opponent'}
                    </div>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                )}
                {!isGenerating && generatedPlans.length === 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '70px 20px', color: '#333', textAlign: 'center' }}>
                    <div style={{ fontSize: 52, filter: 'grayscale(1)', opacity: 0.5 }}>🧠</div>
                    <div style={{ fontSize: 14, color: '#555' }}>Fill the form and click Generate</div>
                    <div style={{ fontSize: 12, color: '#333', maxWidth: 280, lineHeight: 1.7 }}>
                      Optionally scout the opponent first — the AI will use live data to create opponent-specific plans
                    </div>
                    <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
                      {['🤖 Gemini AI', '🌐 Live Data', '⭐ Expert Tactics'].map((f, i) => (
                        <div key={i} style={{ fontSize: 11, color: '#333', textAlign: 'center' }}>{f}</div>
                      ))}
                    </div>
                  </div>
                )}
                {!isGenerating && generatedPlans.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 11, color: '#444', marginBottom: 4 }}>
                      {generatedPlans.length} plans generated
                      {scoutData ? ` · using live ${opponent} scout data` : ''}
                      {user ? ' · saved to MongoDB' : ' · sign in to save'}
                    </div>
                    {generatedPlans.map((plan, i) => {
                      const key = `gen_${i}`;
                      const status = saveStatus[key];
                      return (
                        <div key={i} style={{ position: 'relative' }}>
                          <GamePlanCard plan={plan} index={i} onLoad={handleLoadToBoard}
                            onActivate={plan._id ? () => handleActivate(plan._id) : null}
                            isActive={plan.isActive} isSaved={!!plan._id || status === 'saved'} />
                          {!plan._id && !user && (
                            <button onClick={() => handleSaveSingle(plan, i)}
                              disabled={status === 'saving' || status === 'saved'}
                              style={{ position: 'absolute', top: 12, right: 44, padding: '4px 10px', borderRadius: 6, border: '1px solid #2a2a2a', background: '#111', color: status === 'saved' ? '#22c55e' : '#888', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>
                              {status === 'saving' ? '…' : status === 'saved' ? '✓ Saved' : '☁ Save'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── CUSTOM PLAN TAB ── */}
          {tab === TAB.CUSTOM && (
            <div style={{ maxWidth: 650, margin: '0 auto' }}>
              <CustomPlanForm
                isSaving={isGenerating}
                starters={players.filter(p => !p.isSub)}
                currentFormation={formation || '4-3-3'}
                onSave={handleSaveCustom}
              />
            </div>
          )}

          {/* ── STOCK PLANS TAB ── */}
          {tab === TAB.STOCK && (
            <StockPlansTab onLoad={handleLoadToBoard} onSave={handleSaveStock} />
          )}

          {/* ── SCENARIOS TAB ── */}
          {tab === TAB.SCENARIOS && (
            <ScenariosTab onApply={handleApplyScenario} />
          )}

          {/* ── MY PLANS TAB ── */}
          {tab === TAB.SAVED && (
            <div>
              {!user && (
                <div style={{ padding: '50px 0', textAlign: 'center', color: '#555' }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🔐</div>
                  <div style={{ fontSize: 14 }}>Sign in to view your saved game plans</div>
                </div>
              )}
              {user && isLoading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                  <div style={{ width: 36, height: 36, border: '3px solid #1a1a1a', borderTopColor: '#06b6d4', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                </div>
              )}
              {user && !isLoading && savedPlans.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#444' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                  <div style={{ fontSize: 14 }}>No saved plans yet</div>
                  <div style={{ fontSize: 12, marginTop: 6, color: '#333' }}>Generate plans or save a Stock Plan</div>
                </div>
              )}
              {user && !isLoading && savedPlans.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: '#555' }}>{savedPlans.length} saved plan{savedPlans.length !== 1 ? 's' : ''}</span>
                    <button onClick={loadSavedPlans} style={{ background: 'none', border: '1px solid #1c1c1c', borderRadius: 6, color: '#555', fontSize: 11, padding: '4px 10px', cursor: 'pointer' }}>↻ Refresh</button>
                  </div>
                  {savedPlans.map((plan, i) => (
                    <GamePlanCard key={plan._id || i} plan={plan} index={i} isSaved isActive={plan.isActive}
                      onActivate={handleActivate} onDelete={handleDelete} onLoad={handleLoadToBoard} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
