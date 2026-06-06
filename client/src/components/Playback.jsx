import React, { useRef, useEffect } from 'react';
import { usePlaybackStore } from '../store/usePlaybackStore';
import { useBoardStore } from '../store/useBoardStore';
import { Play, Square, Circle } from 'lucide-react';

const Playback = ({ boardId }) => {
  const {
    isRecording, isPlaying, frames,
    startRecording, stopRecording, setPlaying, clearRecording
  } = usePlaybackStore();
  const { players, drawings, socket } = useBoardStore();

  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  const handleRecord = () => {
    if (isRecording) {
      stopRecording();
    } else {
      clearRecording();
      startRecording(players, drawings);
    }
  };

  const handlePlay = () => {
    if (frames.length === 0) return;
    if (isPlaying) {
      setPlaying(false);
      cancelAnimationFrame(animationRef.current);
    } else {
      setPlaying(true);
      startTimeRef.current = performance.now();
      playLoop(performance.now());
    }
  };

  const playLoop = (currentTime) => {
    const elapsed = currentTime - startTimeRef.current;
    const { frames } = usePlaybackStore.getState();

    let currentFrameIdx = frames.findIndex(f => f.timestamp > elapsed) - 1;

    if (currentFrameIdx === -2) {
      setPlaying(false);
      const lastFrame = frames[frames.length - 1];
      useBoardStore.setState({ players: lastFrame.players, drawings: lastFrame.drawings });
      if (socket) socket.emit('play-snapshot', { boardId, players: lastFrame.players, drawings: lastFrame.drawings });
      return;
    }

    if (currentFrameIdx < 0) currentFrameIdx = 0;

    const currentFrame = frames[currentFrameIdx];
    const nextFrame = frames[currentFrameIdx + 1];

    let interpolatedPlayers = currentFrame.players;

    if (nextFrame) {
      const timeDiff = nextFrame.timestamp - currentFrame.timestamp;
      const progress = (elapsed - currentFrame.timestamp) / timeDiff;

      interpolatedPlayers = currentFrame.players.map((p, i) => {
        const nextP = nextFrame.players[i];
        if (!nextP) return p;
        return { ...p, x: p.x + (nextP.x - p.x) * progress, y: p.y + (nextP.y - p.y) * progress };
      });
    }

    useBoardStore.setState({ players: interpolatedPlayers, drawings: currentFrame.drawings });

    if (socket) {
      socket.emit('play-snapshot', { boardId, players: interpolatedPlayers, drawings: currentFrame.drawings });
    }

    animationRef.current = requestAnimationFrame(playLoop);
  };

  useEffect(() => () => cancelAnimationFrame(animationRef.current), []);

  return (
    <div className="playback-bar">
      <div className="pb-left">
        {/* Record */}
        <button
          id="btn-record"
          onClick={handleRecord}
          disabled={isPlaying}
          className={`pb-btn pb-btn--record ${isRecording ? 'recording' : ''}`}
        >
          {isRecording
            ? <><Square size={12} fill="currentColor" /> Stop</>
            : <><Circle  size={12} fill="currentColor" /> Record Play</>
          }
        </button>

        {/* Play */}
        {frames.length > 0 && !isRecording && (
          <button
            id="btn-play"
            onClick={handlePlay}
            className={`pb-btn pb-btn--play ${isPlaying ? 'playing' : ''}`}
          >
            {isPlaying
              ? <><Square size={12} fill="currentColor" /> Stop</>
              : <><Play   size={12} fill="currentColor" /> Play Back</>
            }
          </button>
        )}
      </div>

      <div className="pb-right">
        {frames.length > 0 && (
          <span className="pb-frames">{frames.length} frames recorded</span>
        )}
      </div>
    </div>
  );
};

export default Playback;
