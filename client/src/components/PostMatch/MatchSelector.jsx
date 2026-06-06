import { useState } from 'react';
import useStore from '../../store/useStore';
import useAuthStore from '../../store/useAuthStore';
import { askGemini } from '../../lib/gemini';
import { matchesApi } from '../../lib/api';

export default function MatchSelector() {
  const {
    loadingMatch, setLoadingMatch, setPostMatchData,
    matchError, setMatchError, recentSearches, addRecentSearch,
  } = useStore();
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');

  const handleAnalyse = async (q) => {
    const search = q || query;
    if (!search.trim()) return;
    setLoadingMatch(true);
    setMatchError(null);
    addRecentSearch(search.trim());
    try {
      // 1. Fetch real-time context from our new Web Search proxy
      const searchRes = await fetch('http://localhost:5000/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: search.trim() })
      });
      const searchData = await searchRes.json();
      const webContext = searchData.context || "No internet context found. Rely on your internal knowledge.";

      // 2. Feed the real data to Ollama to extract and format into our schema
      const prompt = `Based on the following real-world web search results:\n\n"""\n${webContext}\n"""\n\nProvide detailed post-match player ratings and stats for ${search}. Return raw JSON only, no markdown, no backticks, in this exact shape: {"homeTeam":{"name":"string","color":"hex","possession":50,"xG":1.2,"shots":10,"shotsOnTarget":4,"players":[{"number":0,"name":"","position":"","rating":0.0,"summary":"","minutesPlayed":0}]},"awayTeam":{"name":"string","color":"hex","possession":50,"xG":0.8,"shots":8,"shotsOnTarget":3,"players":[{"number":0,"name":"","position":"","rating":0.0,"summary":"","minutesPlayed":0}]},"matchScore":"0-0","matchDate":"","stadium":"","managerSummary":"A punchy 3-sentence tactical summary of the match, highlighting key battles and what decided the result.","keyMoments":[{"minute":0,"description":"","team":"","type":"goal"}]} Ratings out of 10 to 1 decimal. Be realistic based on the provided search context.`;
      
      const data = await askGemini(prompt);
      setPostMatchData(data);

      // Auto-save to DB if logged in (fire-and-forget, non-blocking)
      if (user && data) {
        matchesApi.save({
          query:      search.trim(),
          matchDate:  data.matchDate  || null,
          stadium:    data.stadium    || null,
          matchScore: data.matchScore || null,
          homeTeam:   data.homeTeam,
          awayTeam:   data.awayTeam,
          keyMoments: data.keyMoments || [],
        }).catch(() => {}); // silently ignore DB offline
      }
    } catch (err) {
      setMatchError(err.message || 'Could not fetch match data. Try again.');
    } finally {
      setLoadingMatch(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAnalyse()}
          placeholder="Enter match (e.g. Man City vs Arsenal, March 2025)"
          className="flex-1 bg-dark-800 text-white text-sm px-4 py-3 rounded-xl border border-dark-600
                     placeholder-gray-500 focus:outline-none focus:border-accent transition-all"
        />
        <button
          onClick={() => handleAnalyse()}
          disabled={loadingMatch}
          className="px-6 py-3 bg-accent hover:bg-accent-dark text-white text-sm font-semibold
                     rounded-xl transition-all disabled:opacity-50 shrink-0"
        >
          {loadingMatch ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analysing...
            </span>
          ) : 'Analyse Match'}
        </button>
      </div>

      {recentSearches.length > 0 && (
        <div className="flex gap-2 mt-2">
          <span className="text-[10px] text-gray-500 pt-1">Recent:</span>
          {recentSearches.map((s, i) => (
            <button key={i} onClick={() => { setQuery(s); handleAnalyse(s); }}
              className="text-[10px] px-2.5 py-1 bg-dark-800 text-gray-400 rounded-full
                         border border-dark-600 hover:border-accent hover:text-accent transition-all">
              {s}
            </button>
          ))}
        </div>
      )}

      {matchError && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 text-center">
          {matchError}
          <button onClick={() => handleAnalyse()} className="ml-2 underline text-red-300">Retry</button>
        </div>
      )}

      {loadingMatch && (
        <div className="mt-4 grid grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-8 w-40" />
              <div className="skeleton h-48" />
              {Array.from({ length: 6 }).map((_, j) => <div key={j} className="skeleton h-6" />)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
