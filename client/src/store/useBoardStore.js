import { create } from 'zustand';

// Man City - 4-3-3 (left to right, red)
// Brighton - 4-4-2 (right to left, blue)
const INITIAL_PLAYERS = [
  // ── Man City (Red) ──────────────────────────────────────────
  { id: 'red-0',  team: 'red',  label: '1',  name: 'Ederson',      position: 'GK',  rating: 7.4, x: 5,  y: 50, lockedBy: null },
  { id: 'red-1',  team: 'red',  label: '2',  name: 'Walker',       position: 'RB',  rating: 7.2, x: 22, y: 14, lockedBy: null },
  { id: 'red-2',  team: 'red',  label: '3',  name: 'Ruben Dias',   position: 'CB',  rating: 7.4, x: 22, y: 36, lockedBy: null },
  { id: 'red-3',  team: 'red',  label: '4',  name: 'Aké',          position: 'CB',  rating: 7.1, x: 22, y: 64, lockedBy: null },
  { id: 'red-4',  team: 'red',  label: '5',  name: 'Gvardiol',     position: 'LB',  rating: 6.9, x: 22, y: 86, lockedBy: null },
  { id: 'red-5',  team: 'red',  label: '6',  name: 'Rodri',        position: 'CDM', rating: 7.3, x: 37, y: 50, lockedBy: null },
  { id: 'red-6',  team: 'red',  label: '7',  name: 'De Bruyne',    position: 'CM',  rating: 7.6, x: 40, y: 27, lockedBy: null },
  { id: 'red-7',  team: 'red',  label: '8',  name: 'B. Silva',     position: 'CM',  rating: 7.2, x: 40, y: 73, lockedBy: null },
  { id: 'red-8',  team: 'red',  label: '9',  name: 'Foden',        position: 'RW',  rating: 7.2, x: 48, y: 14, lockedBy: null },
  { id: 'red-9',  team: 'red',  label: '10', name: 'Álvarez',      position: 'ST',  rating: 7.3, x: 48, y: 50, lockedBy: null },
  { id: 'red-10', team: 'red',  label: '11', name: 'Haaland',      position: 'LW',  rating: 7.4, x: 48, y: 86, lockedBy: null },

  // ── Brighton (Blue) ─────────────────────────────────────────
  { id: 'blue-0',  team: 'blue', label: '1',  name: 'Verbruggen',  position: 'GK',  rating: 6.8, x: 95, y: 50, lockedBy: null },
  { id: 'blue-1',  team: 'blue', label: '2',  name: 'Estupinan',   position: 'LB',  rating: 6.9, x: 78, y: 86, lockedBy: null },
  { id: 'blue-2',  team: 'blue', label: '3',  name: 'van Hecke',   position: 'CB',  rating: 6.7, x: 78, y: 64, lockedBy: null },
  { id: 'blue-3',  team: 'blue', label: '4',  name: 'Dunk',        position: 'CB',  rating: 6.8, x: 78, y: 36, lockedBy: null },
  { id: 'blue-4',  team: 'blue', label: '5',  name: 'Lamptey',     position: 'RB',  rating: 6.9, x: 78, y: 14, lockedBy: null },
  { id: 'blue-5',  team: 'blue', label: '6',  name: 'Mitoma',      position: 'LM',  rating: 6.9, x: 62, y: 86, lockedBy: null },
  { id: 'blue-6',  team: 'blue', label: '7',  name: 'Gilmour',     position: 'CM',  rating: 6.9, x: 62, y: 64, lockedBy: null },
  { id: 'blue-7',  team: 'blue', label: '8',  name: 'Gross',       position: 'CM',  rating: 6.8, x: 62, y: 36, lockedBy: null },
  { id: 'blue-8',  team: 'blue', label: '9',  name: 'March',       position: 'RM',  rating: 6.9, x: 62, y: 14, lockedBy: null },
  { id: 'blue-9',  team: 'blue', label: '10', name: 'Welbeck',     position: 'ST',  rating: 6.8, x: 52, y: 38, lockedBy: null },
  { id: 'blue-10', team: 'blue', label: '11', name: 'João Pedro',  position: 'ST',  rating: 6.8, x: 52, y: 62, lockedBy: null },
];

export const useBoardStore = create((set, get) => ({
  socket: null,
  boardId: null,
  sport: 'soccer',
  tool: 'select', // select, pen, arrow, eraser

  players: INITIAL_PLAYERS,
  drawings: [],
  cursors: {}, // { socketId: { x, y, username } }

  setSport: (sport) => set({ sport }),
  setTool: (tool) => set({ tool }),

  updatePlayerPosition: (id, x, y, emit = true) => {
    set(state => ({
      players: state.players.map(p => p.id === id ? { ...p, x, y } : p)
    }));

    if (emit) {
      const { socket, boardId } = get();
      if (socket && boardId) {
        socket.emit('move-player', { boardId, playerId: id, x, y });
      }
    }
  },

  setPlayerLock: (id, socketId) => set(state => ({
    players: state.players.map(p => p.id === id ? { ...p, lockedBy: socketId } : p)
  })),

  releasePlayerLock: (id) => set(state => ({
    players: state.players.map(p => p.id === id ? { ...p, lockedBy: null } : p)
  })),

  lockPlayer: (id) => {
    const { socket, boardId } = get();
    if (socket && boardId) {
      socket.emit('player-busy', { boardId, playerId: id });
    }
  },

  unlockPlayer: (id) => {
    const { socket, boardId } = get();
    if (socket && boardId) {
      socket.emit('player-released', { boardId, playerId: id });
    }
  },

  addDrawing: (stroke, emit = true) => {
    set(state => ({ drawings: [...state.drawings, stroke] }));
    if (emit) {
      const { socket, boardId } = get();
      if (socket && boardId) {
        socket.emit('draw-stroke', { boardId, stroke });
      }
    }
  },

  deleteDrawing: (id, emit = true) => {
    set(state => ({ drawings: state.drawings.filter(d => d.id !== id) }));
    if (emit) {
      const { socket, boardId } = get();
      if (socket && boardId) {
        socket.emit('delete-stroke', { boardId, strokeId: id });
      }
    }
  },

  updateCursor: (cursorData) => set(state => ({
    cursors: { ...state.cursors, [cursorData.socketId]: cursorData }
  })),

  removeCursor: (socketId) => set(state => {
    const newCursors = { ...state.cursors };
    delete newCursors[socketId];
    return { cursors: newCursors };
  })
}));
