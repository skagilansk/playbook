import { api, footballApi } from './api';

// ─── Public: generic ask ──────────────────────────────────────────────────────
export async function askGemini(prompt) {
  // Call the server Gemini proxy
  const res = await api.post('/api/gemini', { 
    payload: { 
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 }
    } 
  });
  return res;
}

// ─── Public: load a full squad ────────────────────────────────────────────────
export async function loadTeamSquad(teamName) {
  const data = await footballApi.getSquad(teamName);
  return {
    teamName: data.teamName,
    formation: data.formation || '4-3-3',
    starters: data.starters || [],
    subs: data.subs || [],
    source: data.source || 'ai'
  };
}

// ─── Public: recent matches ───────────────────────────────────────────────────
export async function loadRecentMatches(teamName) {
  const data = await footballApi.getMatches(teamName);
  return data || [];
}

// ─── Public: scout opponent ───────────────────────────────────────────────────
export async function scoutOpponent(teamName) {
  try {
    const data = await footballApi.getSquad(teamName);
    if (data && data.starters) {
      // Map starters to the shape expected by OpponentPanel:
      // number, name, position, recentRating, note
      return data.starters.map(p => ({
        number: p.number,
        name: p.name,
        position: p.position,
        recentRating: p.recentRating || 7.0,
        note: `${p.name} plays as a ${p.position} and is key in their transition play.`
      }));
    }
    return [];
  } catch (err) {
    console.error('Failed to scout opponent:', err);
    return [];
  }
}
