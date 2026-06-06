import useStore from '../../store/useStore';
import MatchSelector from './MatchSelector';
import TeamRatingsPanel from './TeamRatingsPanel';
import KeyMomentsTimeline from './KeyMomentsTimeline';
import StatsComparison from './StatsComparison';

export default function PostMatchView() {
  const postMatchData = useStore((s) => s.postMatchData);

  return (
    <div className="h-full overflow-y-auto px-6 py-4 space-y-5">
      <MatchSelector />
      {postMatchData && (
        <>
          {/* Match header */}
          <div className="text-center">
            <div className="text-lg font-bold">
              <span style={{ color: postMatchData.homeTeam?.color || '#3b82f6' }}>
                {postMatchData.homeTeam?.name}
              </span>
              <span className="mx-3 text-2xl font-extrabold text-white">
                {postMatchData.matchScore}
              </span>
              <span style={{ color: postMatchData.awayTeam?.color || '#ef4444' }}>
                {postMatchData.awayTeam?.name}
              </span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {postMatchData.matchDate} {postMatchData.stadium && `• ${postMatchData.stadium}`}
            </div>
          </div>

          {/* AI Manager Summary */}
          {postMatchData.managerSummary && (
            <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-500/20 rounded-xl p-4">
              <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">🤖 Assistant Manager Debrief</div>
              <p className="text-sm text-gray-300 leading-relaxed font-medium italic">"{postMatchData.managerSummary}"</p>
            </div>
          )}

          {/* Team ratings side by side */}
          <div className="grid grid-cols-2 gap-4">
            <TeamRatingsPanel team={postMatchData.homeTeam} side="home" />
            <TeamRatingsPanel team={postMatchData.awayTeam} side="away" />
          </div>

          <KeyMomentsTimeline moments={postMatchData.keyMoments || []} />
          <StatsComparison home={postMatchData.homeTeam} away={postMatchData.awayTeam} />
        </>
      )}
    </div>
  );
}
