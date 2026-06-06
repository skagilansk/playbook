import { create } from 'zustand';

export const usePlaybackStore = create((set, get) => ({
  isRecording: false,
  isPlaying: false,
  frames: [], // { timestamp, players, drawings }
  startTime: null,

  startRecording: (initialPlayers, initialDrawings) => set({ 
    isRecording: true, 
    startTime: Date.now(),
    frames: [{ timestamp: 0, players: JSON.parse(JSON.stringify(initialPlayers)), drawings: [...initialDrawings] }]
  }),

  stopRecording: () => set({ isRecording: false }),

  // Push a new frame when something changes during recording
  recordFrame: (players, drawings) => {
    const { isRecording, startTime, frames } = get();
    if (!isRecording) return;
    
    const timestamp = Date.now() - startTime;
    set({ 
      frames: [...frames, { 
        timestamp, 
        players: JSON.parse(JSON.stringify(players)), 
        drawings: [...drawings] 
      }] 
    });
  },

  setPlaying: (isPlaying) => set({ isPlaying }),
  
  clearRecording: () => set({ frames: [], startTime: null, isRecording: false, isPlaying: false })
}));
