/**
 * perplexity.js — Perplexity AI (sonar model) for Playbook Live
 * Calls go through the Express proxy at /api/perplexity to avoid browser CORS.
 * Requires VITE_PERPLEXITY_API_KEY in your .env file.
 *
 * Get a free API key at: https://www.perplexity.ai/settings/api
 */

const PROXY_URL = "http://localhost:5000/api/perplexity";

// ─── Core caller ──────────────────────────────────────────────────────────────
async function callPerplexity(systemPrompt, userPrompt) {
  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar",           // free tier model
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user",   content: userPrompt },
      ],
      temperature: 0.2,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    if (res.status === 401) throw new Error("Invalid Perplexity API key. Check your .env file.");
    if (res.status === 429) throw new Error("Perplexity rate limit hit. Try again shortly.");
    throw new Error(errBody.error || `Perplexity proxy error ${res.status}`);
  }

  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty response from Perplexity.");

  // Strip markdown code fences if present
  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/[\[{][\s\S]*[\]}]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Could not parse Perplexity response as JSON.");
  }
}

// ─── Public: generic ask ──────────────────────────────────────────────────────
export async function askPerplexity(prompt) {
  return callPerplexity(
    "You are a football tactics expert. Always respond with valid JSON only. No prose, no markdown, no explanation.",
    prompt
  );
}

// ─── Public: load a full squad ────────────────────────────────────────────────
export async function loadTeamSquad(teamName) {
  const system = `You are a football data expert with up-to-date knowledge of the 2024-25 season.
Always respond with valid JSON only. No markdown, no extra text.`;

  const startersPrompt = `Give the 2024-25 starting XI for ${teamName} as a JSON object.
Use real player names, real jersey numbers, real positions (GK/CB/LB/RB/CDM/CM/CAM/LW/RW/ST), and realistic form ratings (5.0-9.5).
Also include the best formation string.
Example: {"formation":"4-3-3","starters":[{"number":1,"name":"Raya","position":"GK","recentRating":7.8}]}
Return exactly 11 starters.`;

  const subsPrompt = `Give 5 substitute players for ${teamName} 2024-25 season as a JSON object.
Use real player names, jersey numbers, positions, and realistic form ratings (5.0-9.5).
Example: {"subs":[{"number":13,"name":"Turner","position":"GK","recentRating":6.5}]}`;

  const [startersData, subsData] = await Promise.all([
    callPerplexity(system, startersPrompt),
    callPerplexity(system, subsPrompt),
  ]);

  return {
    teamName,
    formation: startersData.formation || "4-3-3",
    starters: startersData.starters || startersData.players || [],
    subs: subsData.subs || subsData.players || [],
  };
}

// ─── Public: recent matches ───────────────────────────────────────────────────
export async function loadRecentMatches(teamName) {
  const system = `You are a football analyst with real-time web access. Always respond with valid JSON only.`;
  const prompt = `Give the last 5 Premier League results for ${teamName} in 2024-25.
Return a JSON object with a "matches" array.
Each match: date (e.g. "28 Apr 2025"), home team name, away team name, score ("2-1"), result from ${teamName}'s view ("W","D","L"), competition.
Example: {"matches":[{"date":"28 Apr 2025","home":"Arsenal","away":"Chelsea","score":"2-0","result":"W","competition":"Premier League"}]}`;

  const data = await callPerplexity(system, prompt);
  if (Array.isArray(data)) return data;
  if (data.matches && Array.isArray(data.matches)) return data.matches;
  return [];
}

// ─── Public: scout opponent ───────────────────────────────────────────────────
export async function scoutOpponent(teamName) {
  const system = `You are a football scout with real-time knowledge. Always respond with valid JSON only.`;
  const prompt = `Scout ${teamName}'s likely 2024-25 starting XI.
Return a JSON object with a "players" array.
Each player: number (int), name (string), position (GK/CB/LB/RB/CDM/CM/CAM/LW/RW/ST), recentRating (float 5.0-9.5), note (1 sentence tactical observation).
Example: {"players":[{"number":9,"name":"Firmino","position":"ST","recentRating":7.2,"note":"Drops deep to link play."}]}
Return exactly 11 players.`;

  const data = await callPerplexity(system, prompt);
  if (Array.isArray(data)) return data;
  if (data.players && Array.isArray(data.players)) return data.players;
  return [];
}
