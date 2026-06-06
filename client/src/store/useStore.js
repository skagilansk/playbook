import { create } from 'zustand';
import formations from '../lib/formations';

const defaultPlayers = [
  { id: 'p1',  number: 1,  name: 'Ederson',   position: 'GK',  role: '', roleNote: '', x: 50, y: 90, recentRating: null, isSub: false, zone: null },
  { id: 'p2',  number: 2,  name: 'Walker',    position: 'RB',  role: '', roleNote: '', x: 82, y: 72, recentRating: null, isSub: false, zone: null },
  { id: 'p3',  number: 5,  name: 'Stones',    position: 'CB',  role: '', roleNote: '', x: 62, y: 76, recentRating: null, isSub: false, zone: null },
  { id: 'p4',  number: 14, name: 'Laporte',   position: 'CB',  role: '', roleNote: '', x: 38, y: 76, recentRating: null, isSub: false, zone: null },
  { id: 'p5',  number: 3,  name: 'Ake',       position: 'LB',  role: '', roleNote: '', x: 18, y: 72, recentRating: null, isSub: false, zone: null },
  { id: 'p6',  number: 16, name: 'Rodri',     position: 'CDM', role: '', roleNote: '', x: 50, y: 58, recentRating: null, isSub: false, zone: null },
  { id: 'p7',  number: 8,  name: 'Gundogan',  position: 'CM',  role: '', roleNote: '', x: 35, y: 50, recentRating: null, isSub: false, zone: null },
  { id: 'p8',  number: 17, name: 'De Bruyne', position: 'CAM', role: '', roleNote: '', x: 65, y: 50, recentRating: null, isSub: false, zone: null },
  { id: 'p9',  number: 47, name: 'Foden',     position: 'LW',  role: '', roleNote: '', x: 18, y: 25, recentRating: null, isSub: false, zone: null },
  { id: 'p10', number: 26, name: 'Mahrez',    position: 'RW',  role: '', roleNote: '', x: 82, y: 25, recentRating: null, isSub: false, zone: null },
  { id: 'p11', number: 9,  name: 'Haaland',   position: 'ST',  role: '', roleNote: '', x: 50, y: 18, recentRating: null, isSub: false, zone: null },
  { id: 'p12', number: 31, name: 'Ortega',    position: 'GK',  role: '', roleNote: '', x: 0, y: 0, recentRating: null, isSub: true, zone: null },
  { id: 'p13', number: 7,  name: 'Sterling',  position: 'LW',  role: '', roleNote: '', x: 0, y: 0, recentRating: null, isSub: true, zone: null },
  { id: 'p14', number: 20, name: 'Bernardo',  position: 'CM',  role: '', roleNote: '', x: 0, y: 0, recentRating: null, isSub: true, zone: null },
  { id: 'p15', number: 4,  name: 'Phillips',  position: 'CDM', role: '', roleNote: '', x: 0, y: 0, recentRating: null, isSub: true, zone: null },
  { id: 'p16', number: 10, name: 'Grealish',  position: 'CAM', role: '', roleNote: '', x: 0, y: 0, recentRating: null, isSub: true, zone: null },
];

const defaultOpponents = Array.from({ length: 11 }).map((_, i) => ({
  id: `op${i + 1}`,
  number: i + 1,
  name: `Opponent ${i + 1}`,
  position: 'OPP',
  x: 50,
  y: 10,
}));

const useStore = create((set, get) => ({
  // ── Mode ──────────────────────────────────────────────────────────────────
  mode: 'prematch',
  setMode: (mode) => set({ mode }),

  // ── Our Team ──────────────────────────────────────────────────────────────
  ourTeamName: 'Man City',
  setOurTeamName: (name) => set({ ourTeamName: name }),

  // ── Players ───────────────────────────────────────────────────────────────
  players: defaultPlayers,
  updatePlayer: (id, updates) => set((s) => ({
    players: s.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
  })),
  resetPositions: () => {
    const f = formations[get().formation] || formations['4-3-3'];
    set((s) => ({
      players: s.players.map((p, i) => p.isSub ? p : { ...p, x: f[i]?.x ?? p.x, y: f[i]?.y ?? p.y }),
    }));
  },

  // Load a full squad from AI into our players list
  loadSquadFromAI: (starters, subs, formationName, source) => {
    const f = formations[formationName] || formations['4-3-3'];
    const newPlayers = [
      ...starters.slice(0, 11).map((p, i) => ({
        id: `p${i + 1}`,
        number: p.number || i + 1,
        name: p.name || `Player ${i + 1}`,
        position: p.position || 'CM',
        recentRating: p.recentRating ?? null,
        role: '', roleNote: '', zone: null,
        isSub: false,
        x: f[i]?.x ?? 50,
        y: f[i]?.y ?? 50,
      })),
      ...subs.slice(0, 7).map((p, i) => ({
        id: `p${i + 12}`,
        number: p.number || i + 12,
        name: p.name || `Sub ${i + 1}`,
        position: p.position || 'CM',
        recentRating: p.recentRating ?? null,
        role: '', roleNote: '', zone: null,
        isSub: true,
        x: 0, y: 0,
      })),
    ];
    set({ players: newPlayers, formation: formationName || get().formation, squadSource: source || null });
  },

  // Swap a starter and sub
  swapPlayers: (starterId, subId) => set((s) => {
    const starterIdx = s.players.findIndex((p) => p.id === starterId);
    const subIdx = s.players.findIndex((p) => p.id === subId);
    if (starterIdx === -1 || subIdx === -1) return {};

    const starter = s.players[starterIdx];
    const sub = s.players[subIdx];
    const f = formations[s.formation] || formations['4-3-3'];

    // Sub takes starter's position on pitch; starter becomes sub
    const newPlayers = [...s.players];
    newPlayers[starterIdx] = {
      ...sub,
      id: starter.id,
      isSub: false,
      x: starter.x,
      y: starter.y,
    };
    newPlayers[subIdx] = {
      ...starter,
      id: sub.id,
      isSub: true,
      x: 0, y: 0,
    };
    return { players: newPlayers };
  }),

  // AI squad loading state
  loadingSquad: false,
  squadError: null,
  squadSource: null,
  setLoadingSquad: (v) => set({ loadingSquad: v, squadError: v ? null : get().squadError }),
  setSquadError: (err) => set({ squadError: err }),
  setSquadSource: (src) => set({ squadSource: src }),

  // Recent matches for our team
  recentMatches: [],
  loadingMatches: false,
  setRecentMatches: (matches) => set({ recentMatches: matches }),
  setLoadingMatches: (v) => set({ loadingMatches: v }),

  // ── Formation ─────────────────────────────────────────────────────────────
  formation: '4-3-3',
  setFormation: (formation) => {
    const f = formations[formation];
    if (!f) return;
    set((s) => ({
      formation,
      players: s.players.map((p, i) => p.isSub ? p : { ...p, x: f[i]?.x ?? p.x, y: f[i]?.y ?? p.y }),
    }));
  },

  // ── Drawing ───────────────────────────────────────────────────────────────
  drawings: [],
  activeTool: 'select',
  setActiveTool: (activeTool) => set({ activeTool }),
  addDrawing: (drawing) => set((s) => ({ drawings: [...s.drawings, drawing] })),
  removeDrawing: (index) => set((s) => ({ drawings: s.drawings.filter((_, i) => i !== index) })),
  clearDrawings: () => set({ drawings: [] }),

  // ── Selection & Role Modal ────────────────────────────────────────────────
  selectedPlayerId: null,
  roleModalOpen: false,
  setSelectedPlayer: (id) => set({ selectedPlayerId: id }),
  openRoleModal: (id) => set({ selectedPlayerId: id, roleModalOpen: true }),
  closeRoleModal: () => set({ roleModalOpen: false }),

  // Substitute swap mode
  swapModeSubId: null,  // which sub is pending swap
  setSwapMode: (subId) => set({ swapModeSubId: subId }),
  clearSwapMode: () => set({ swapModeSubId: null }),

  // ── Playback ──────────────────────────────────────────────────────────────
  playData: [],
  isRecording: false,
  isPlaying: false,
  playbackFrame: 0,
  previewVideo: null,
  startRecording: () => set({ isRecording: true, playData: [], isPlaying: false, previewVideo: null }),
  stopRecording: () => set({ isRecording: false }),
  setPreviewVideo: (data) => set({ previewVideo: data }),
  pushFrame: (frame) => set((s) => ({ playData: [...s.playData, frame] })),
  startPlayback: () => set({ isPlaying: true, playbackFrame: 0 }),
  stopPlayback: () => set({ isPlaying: false, playbackFrame: 0 }),
  setPlaybackFrame: (f) => set({ playbackFrame: f }),

  // ── Opponent ──────────────────────────────────────────────────────────────
  opponentPlayers: [],
  opponentName: '',
  opponentFormation: '4-3-3',
  opponentSquadSource: null,
  tacticalNotes: '',
  loadingOpponent: false,
  opponentError: null,
  opponentRecentMatches: [],
  loadingOpponentMatches: false,
  opponentSwapModeSubId: null,
  ball: { x: 50, y: 50 },
  intensity: 'Medium', // Low | Medium | High
  assistantAdvice: null,
  showPassingNetwork: false,
  showDangerMap: true,
  pitchTheme: 'classic', // classic | dark | blueprint
  
  updateBall: (pos) => set({ ball: pos }),
  setIntensity: (val) => set({ intensity: val }),
  setAssistantAdvice: (advice) => set({ assistantAdvice: advice }),
  togglePassingNetwork: () => set((s) => ({ showPassingNetwork: !s.showPassingNetwork })),
  toggleDangerMap: () => set((s) => ({ showDangerMap: !s.showDangerMap })),
  setPitchTheme: (theme) => set({ pitchTheme: theme }),
  setOpponentPlayers: (players) => set({ opponentPlayers: players }),
  updateOpponentPlayer: (id, updates) => set((s) => ({
    opponentPlayers: s.opponentPlayers.map((p) => (p.id === id ? { ...p, ...updates } : p)),
  })),
  setOpponentName: (name) => set({ opponentName: name }),
  setTacticalNotes: (notes) => set({ tacticalNotes: notes }),
  setLoadingOpponent: (v) => set({ loadingOpponent: v, opponentError: v ? null : get().opponentError }),
  setOpponentError: (err) => set({ opponentError: err }),
  setOpponentRecentMatches: (matches) => set({ opponentRecentMatches: matches }),
  setLoadingOpponentMatches: (v) => set({ loadingOpponentMatches: v }),
  setOpponentSwapMode: (subId) => set({ opponentSwapModeSubId: subId }),
  clearOpponentSwapMode: () => set({ opponentSwapModeSubId: null }),

  loadOpponentSquadFromAI: (starters, subs, formationName, source) => {
    const f = formations[formationName] || formations['4-3-3'];
    const newOpponentPlayers = [
      ...starters.slice(0, 11).map((p, i) => ({
        id: `op${i + 1}`,
        number: p.number || i + 1,
        name: p.name || `Opponent ${i + 1}`,
        position: p.position || 'CM',
        recentRating: p.recentRating ?? null,
        role: '', roleNote: '', zone: null,
        isSub: false,
        x: 100 - (f[i]?.x ?? 50),
        y: 100 - (f[i]?.y ?? 50),
      })),
      ...subs.slice(0, 7).map((p, i) => ({
        id: `op${i + 12}`,
        number: p.number || i + 12,
        name: p.name || `Sub ${i + 1}`,
        position: p.position || 'CM',
        recentRating: p.recentRating ?? null,
        role: '', roleNote: '', zone: null,
        isSub: true,
        x: 100, y: 100, // off pitch
      })),
    ];
    set({
      opponentPlayers: newOpponentPlayers,
      opponentFormation: formationName || get().opponentFormation,
      opponentSquadSource: source || null
    });
  },

  swapOpponentPlayers: (starterId, subId) => set((s) => {
    const starterIdx = s.opponentPlayers.findIndex((p) => p.id === starterId);
    const subIdx = s.opponentPlayers.findIndex((p) => p.id === subId);
    if (starterIdx === -1 || subIdx === -1) return {};

    const starter = s.opponentPlayers[starterIdx];
    const sub = s.opponentPlayers[subIdx];

    const newPlayers = [...s.opponentPlayers];
    newPlayers[starterIdx] = {
      ...sub,
      id: starter.id,
      isSub: false,
      x: starter.x,
      y: starter.y,
    };
    newPlayers[subIdx] = {
      ...starter,
      id: sub.id,
      isSub: true,
      x: sub.x,
      y: sub.y,
    };
    return { opponentPlayers: newPlayers };
  }),

  resetOpponentPositions: () => {
    const f = formations[get().opponentFormation] || formations['4-3-3'];
    set((s) => ({
      opponentPlayers: s.opponentPlayers.map((p, i) => p.isSub ? p : { ...p, x: 100 - (f[i]?.x ?? p.x), y: 100 - (f[i]?.y ?? p.y) }),
    }));
  },

  setOpponentFormation: (formationName) => {
    const f = formations[formationName] || formations['4-3-3'];
    set((s) => {
      let currentOps = s.opponentPlayers;
      if (currentOps.length === 0) {
        // Create 11 opponent players
        currentOps = Array.from({ length: 11 }).map((_, i) => ({
          id: `op${i + 1}`,
          number: i + 1,
          name: `Opponent ${i + 1}`,
          position: 'OPP',
          x: 100 - (f[i]?.x ?? 50),
          y: 100 - (f[i]?.y ?? 50),
        }));
      } else {
        currentOps = currentOps.map((p, i) => p.isSub ? p : ({
          ...p,
          x: 100 - (f[i]?.x ?? p.x),
          y: 100 - (f[i]?.y ?? p.y),
        }));
      }
      return { opponentPlayers: currentOps, opponentFormation: formationName };
    });
  },

  // ── Post-match ────────────────────────────────────────────────────────────
  postMatchData: null,
  loadingMatch: false,
  matchError: null,
  recentSearches: [],
  setPostMatchData: (data) => set({ postMatchData: data }),
  setLoadingMatch: (v) => set({ loadingMatch: v, matchError: v ? null : get().matchError }),
  setMatchError: (err) => set({ matchError: err }),
  addRecentSearch: (q) => set((s) => ({
    recentSearches: [q, ...s.recentSearches.filter((x) => x !== q)].slice(0, 5),
  })),

  // ── Animation Preview ─────────────────────────────────────────────────────
  isPreviewing: false,
  previewAnimation: async (frames) => {
    if (!frames || frames.length === 0) return;
    const originalPlayers = [...get().players];
    const originalOps = [...get().opponentPlayers];
    const originalBall = { ...get().ball };
    set({ isPreviewing: true });

    // Helper to sleep
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (const frame of frames) {
      const { offsets, opponentOffsets, ballOffset, duration } = frame;
      set((s) => ({
        players: s.players.map(p => {
          const off = offsets?.[p.id];
          if (!off) return p;
          return { ...p, x: p.x + (off.dx || 0), y: p.y + (off.dy || 0) };
        }),
        opponentPlayers: s.opponentPlayers.map(p => {
          const off = opponentOffsets?.[p.id];
          if (!off) return p;
          return { ...p, x: p.x + (off.dx || 0), y: p.y + (off.dy || 0) };
        }),
        ball: ballOffset 
          ? { x: s.ball.x + (ballOffset.dx || 0), y: s.ball.y + (ballOffset.dy || 0) }
          : s.ball
      }));
      await sleep(duration || 1000);
    }

    // Wait a bit at the end
    await sleep(1500);

    // Reset
    set({ 
      players: originalPlayers, 
      opponentPlayers: originalOps,
      ball: originalBall,
      isPreviewing: false 
    });

    // Auto-stop recording if it was triggered for this preview
    if (get().isRecording) {
      set({ isRecording: false });
    }
  },

  // ── Tactical Clipboard (Multi-Plan Tabs) ──────────────────────────────────
  activePlans: [], // { id, title, type: 'stock'|'scenario'|'generated', data }
  addToClipboard: (plan) => set((s) => {
    if (s.activePlans.some(p => p.id === plan.id)) return s;
    return { activePlans: [...s.activePlans, plan].slice(-5) }; // Keep last 5
  }),
  removeFromClipboard: (id) => set((s) => ({
    activePlans: s.activePlans.filter(p => p.id !== id)
  })),

  // ── AI Assistant Management ───────────────────────────────────────────────
  generateAssistantAdvice: async () => {
    const { players, opponentPlayers, formation, intensity, assistantAdvice } = get();
    // Simplified trigger logic — if advice already exists, maybe skip or debounced
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY; 
      // We'll use a direct fetch here for simplicity or call the server
      const prompt = `You are a professional Assistant Manager.
Board State:
- Formation: ${formation}
- Intensity: ${intensity}
- Our Players: ${players.filter(p=>!p.isSub).map(p=>p.name).join(', ')}
- Opponents: ${opponentPlayers.map(p=>p.name).join(', ')}

Provide 3 quick, punchy "Assistant Notes" for the manager. 
Include: 
1. A tactical observation (e.g. "We are leaving too much space in the half-spaces").
2. A workload warning (based on intensity ${intensity}).
3. A substitution suggestion.

Return as a JSON object: { "notes": [ { "type": "tactical"|"workload"|"sub", "text": "...", "urgency": "low"|"med"|"high" } ] }
Return ONLY JSON.`;

      // For now, let's just use a fetch to the server endpoint or generic logic
      // To keep it fast, I'll add a mock response here if the key is missing, 
      // but ideally we'd hit /api/gameplans/generate or similar.
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await response.json();
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      set({ assistantAdvice: parsed.notes });
    } catch (err) {
      console.warn('Assistant Advice failed:', err.message);
    }
  },
}));

export default useStore;
