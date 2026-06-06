import { useEffect, useState } from 'react';
import { ratingColor } from '../../lib/pitchUtils';

export default function StatsComparison({ home, away }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(false);
    const t = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(t);
  }, [home, away]);

  if (!home?.players || !away?.players) return null;

  const homeAvg = home.players.reduce((s, p) => s + p.rating, 0) / home.players.length;
  const awayAvg = away.players.reduce((s, p) => s + p.rating, 0) / away.players.length;
  const homeBest = [...home.players].sort((a, b) => b.rating - a.rating)[0];
  const awayBest = [...away.players].sort((a, b) => b.rating - a.rating)[0];
  const homeWorst = [...home.players].sort((a, b) => a.rating - b.rating)[0];
  const awayWorst = [...away.players].sort((a, b) => a.rating - b.rating)[0];

  const stats = [
    {
      label: 'Possession',
      homeVal: `${home.possession || 50}%`,
      awayVal: `${away.possession || 50}%`,
      homePct: home.possession || 50,
      awayPct: away.possession || 50,
      homeColor: home.color || '#3b82f6',
      awayColor: away.color || '#ef4444',
    },
    {
      label: 'Expected Goals (xG)',
      homeVal: (home.xG || 0).toFixed(2),
      awayVal: (away.xG || 0).toFixed(2),
      homePct: Math.min(((home.xG || 0) / Math.max(home.xG || 1, away.xG || 1)) * 100, 100),
      awayPct: Math.min(((away.xG || 0) / Math.max(home.xG || 1, away.xG || 1)) * 100, 100),
      homeColor: home.color || '#3b82f6',
      awayColor: away.color || '#ef4444',
    },
    {
      label: 'Shots (On Target)',
      homeVal: `${home.shots || 0} (${home.shotsOnTarget || 0})`,
      awayVal: `${away.shots || 0} (${away.shotsOnTarget || 0})`,
      homePct: Math.min(((home.shots || 0) / Math.max(home.shots || 1, away.shots || 1)) * 100, 100),
      awayPct: Math.min(((away.shots || 0) / Math.max(home.shots || 1, away.shots || 1)) * 100, 100),
      homeColor: home.color || '#3b82f6',
      awayColor: away.color || '#ef4444',
    },
    {
      label: 'Average Rating',
      homeVal: homeAvg.toFixed(1),
      awayVal: awayAvg.toFixed(1),
      homePct: (homeAvg / 10) * 100,
      awayPct: (awayAvg / 10) * 100,
      homeColor: ratingColor(homeAvg),
      awayColor: ratingColor(awayAvg),
    },
    {
      label: 'Best Player',
      homeVal: `${homeBest?.name} (${homeBest?.rating?.toFixed(1)})`,
      awayVal: `${awayBest?.name} (${awayBest?.rating?.toFixed(1)})`,
      homePct: ((homeBest?.rating || 0) / 10) * 100,
      awayPct: ((awayBest?.rating || 0) / 10) * 100,
      homeColor: ratingColor(homeBest?.rating || 0),
      awayColor: ratingColor(awayBest?.rating || 0),
    },
    {
      label: 'Worst Player',
      homeVal: `${homeWorst?.name} (${homeWorst?.rating?.toFixed(1)})`,
      awayVal: `${awayWorst?.name} (${awayWorst?.rating?.toFixed(1)})`,
      homePct: ((homeWorst?.rating || 0) / 10) * 100,
      awayPct: ((awayWorst?.rating || 0) / 10) * 100,
      homeColor: ratingColor(homeWorst?.rating || 0),
      awayColor: ratingColor(awayWorst?.rating || 0),
    },
  ];

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-600 p-4">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Stats Comparison</h3>
      <div className="space-y-4">
        {stats.map((stat, i) => (
          <div key={i}>
            <div className="text-[10px] text-gray-500 text-center mb-1 font-semibold">{stat.label}</div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-gray-300 w-28 text-right truncate font-medium">{stat.homeVal}</span>
              <div className="flex-1 flex gap-1 h-4">
                <div className="flex-1 flex justify-end">
                  <div
                    className="h-full rounded-l-full transition-all duration-1000 ease-out"
                    style={{
                      width: animate ? `${stat.homePct}%` : '0%',
                      backgroundColor: stat.homeColor,
                      opacity: 0.7,
                    }}
                  />
                </div>
                <div className="flex-1">
                  <div
                    className="h-full rounded-r-full transition-all duration-1000 ease-out"
                    style={{
                      width: animate ? `${stat.awayPct}%` : '0%',
                      backgroundColor: stat.awayColor,
                      opacity: 0.7,
                    }}
                  />
                </div>
              </div>
              <span className="text-[10px] text-gray-300 w-28 truncate font-medium">{stat.awayVal}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
