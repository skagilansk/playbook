import { useEffect, useRef } from 'react';
import useStore from '../../store/useStore';
import { lerp } from '../../lib/pitchUtils';

export default function PlaybackBar() {
  const {
    isRecording, isPlaying, playData,
    startRecording, stopRecording, pushFrame,
    startPlayback, stopPlayback, players,
    updatePlayer, playbackFrame, setPlaybackFrame,
  } = useStore();

  const intervalRef = useRef(null);
  const rafRef = useRef(null);
  const frameRef = useRef(0);

  // Recording: capture positions every 500ms
  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        const starters = useStore.getState().players.filter((p) => !p.isSub);
        const frame = starters.map((p) => ({ id: p.id, x: p.x, y: p.y }));
        pushFrame(frame);
      }, 500);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRecording]);

  // Playback: interpolate between frames
  useEffect(() => {
    if (!isPlaying || playData.length < 2) return;
    frameRef.current = 0;
    const fps = 60;
    const frameDuration = 500; // ms per recorded frame
    const totalDuration = (playData.length - 1) * frameDuration;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      if (elapsed >= totalDuration) {
        stopPlayback();
        return;
      }
      const progress = elapsed / frameDuration;
      const frameIdx = Math.floor(progress);
      const t = progress - frameIdx;
      const from = playData[frameIdx];
      const to = playData[Math.min(frameIdx + 1, playData.length - 1)];

      from.forEach((fp, i) => {
        const tp = to[i];
        if (fp && tp) {
          updatePlayer(fp.id, { x: lerp(fp.x, tp.x, t), y: lerp(fp.y, tp.y, t) });
        }
      });

      setPlaybackFrame(frameIdx);
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying]);

  const handleStop = () => {
    if (isRecording) stopRecording();
    if (isPlaying) stopPlayback();
  };

  return (
    <div className="h-12 bg-dark-800 border-t border-dark-600 flex items-center justify-center gap-4 px-6 shrink-0 no-print">
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isPlaying}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          isRecording
            ? 'bg-red-500/20 text-red-400 border border-red-500/40'
            : 'bg-dark-700 text-gray-300 hover:bg-dark-600 border border-dark-600'
        } disabled:opacity-40`}
      >
        {isRecording && <span className="recording-dot" />}
        {isRecording ? 'Stop Rec' : '⏺ Record'}
      </button>

      <button
        onClick={startPlayback}
        disabled={isRecording || playData.length < 2}
        className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-dark-700 text-gray-300
                   hover:bg-dark-600 border border-dark-600 transition-all disabled:opacity-40"
      >
        ▶ Play
      </button>

      <button
        onClick={handleStop}
        disabled={!isRecording && !isPlaying}
        className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-dark-700 text-gray-300
                   hover:bg-dark-600 border border-dark-600 transition-all disabled:opacity-40"
      >
        ⏹ Stop
      </button>

      {isRecording && (
        <span className="text-[11px] text-gray-400 font-mono">
          Frames: {playData.length}
        </span>
      )}

      {playData.length >= 2 && !isRecording && (
        <input
          type="range"
          min={0}
          max={playData.length - 1}
          value={playbackFrame}
          onChange={(e) => {
            const idx = parseInt(e.target.value);
            setPlaybackFrame(idx);
            const frame = playData[idx];
            if (frame) frame.forEach((fp) => updatePlayer(fp.id, { x: fp.x, y: fp.y }));
          }}
          className="w-32 accent-accent"
        />
      )}
    </div>
  );
}
