/**
 * api.js — Centralised API client for Playbook Live
 *
 * All requests go to the Express server. The JWT token is automatically
 * attached from localStorage so callers don't have to think about auth.
 */

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ── Core fetch wrapper ────────────────────────────────────────────────────────

async function request(method, path, body) {
  const token = localStorage.getItem('pb_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  // 503 = DB offline, return null so callers can degrade gracefully
  if (res.status === 503) return null;

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error ${res.status}`);
  }

  return res.json();
}

export const api = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  delete: (path)        => request('DELETE', path),
};

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (username, email, password) =>
    api.post('/api/auth/register', { username, email, password }),

  login: (email, password) =>
    api.post('/api/auth/login', { email, password }),
};

// ── Squads ────────────────────────────────────────────────────────────────────

export const squadsApi = {
  list:   ()                       => api.get('/api/squads'),
  get:    (id)                     => api.get(`/api/squads/${id}`),
  create: (squad)                  => api.post('/api/squads', squad),
  update: (id, squad)              => api.put(`/api/squads/${id}`, squad),
  delete: (id)                     => api.delete(`/api/squads/${id}`),
};

// ── Matches ───────────────────────────────────────────────────────────────────

export const matchesApi = {
  list:   ()           => api.get('/api/matches'),
  get:    (id)         => api.get(`/api/matches/${id}`),
  save:   (match)      => api.post('/api/matches', match),
  delete: (id)         => api.delete(`/api/matches/${id}`),
};

// ── Boards ────────────────────────────────────────────────────────────────────

export const boardsApi = {
  list:   ()           => api.get('/api/boards'),
  get:    (id)         => api.get(`/api/boards/${id}`),
  create: (board)      => api.post('/api/boards', board),
  update: (id, board)  => api.put(`/api/boards/${id}`, board),
};

// ── Game Plans ────────────────────────────────────────────────────────────────

export const gamePlansApi = {
  list:     ()              => api.get('/api/gameplans'),
  get:      (id)            => api.get(`/api/gameplans/${id}`),
  save:     (plan)          => api.post('/api/gameplans', plan),
  update:   (id, plan)      => api.put(`/api/gameplans/${id}`, plan),
  delete:   (id)            => api.delete(`/api/gameplans/${id}`),
  activate: (id)            => api.put(`/api/gameplans/${id}/activate`, {}),
  generate: (params)        => api.post('/api/gameplans/generate', params),

  /**
   * Scout an opponent — fetches live form, formation, key players via Perplexity/Gemini.
   * @param {string} opponent
   * @param {string} [competition]
   * @param {string} [ourTeamName]
   */
  scout: ({ opponent, competition, ourTeamName }) =>
    api.post('/api/gameplans/scout', { opponent, competition, ourTeamName }),
};

// ── Football Data ────────────────────────────────────────────────────────────

export const footballApi = {
  getSquad: (teamName) => api.get(`/api/football/squad?teamName=${encodeURIComponent(teamName)}`),
  getMatches: (teamName) => api.get(`/api/football/matches?teamName=${encodeURIComponent(teamName)}`),
};
