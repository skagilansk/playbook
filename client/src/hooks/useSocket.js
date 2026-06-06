import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useBoardStore } from '../store/useBoardStore';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useSocket = () => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const boardStore = useBoardStore();

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    // Board events setup
    socketRef.current.on('move-player', ({ playerId, x, y }) => {
      useBoardStore.getState().updatePlayerPosition(playerId, x, y, false);
    });

    socketRef.current.on('player-busy', ({ playerId, lockedBy }) => {
      useBoardStore.getState().setPlayerLock(playerId, lockedBy);
    });

    socketRef.current.on('player-released', ({ playerId }) => {
      useBoardStore.getState().releasePlayerLock(playerId);
    });

    socketRef.current.on('initial-locks', (locks) => {
      Object.entries(locks).forEach(([playerId, lockedBy]) => {
        useBoardStore.getState().setPlayerLock(playerId, lockedBy);
      });
    });

    socketRef.current.on('draw-stroke', ({ stroke }) => {
      useBoardStore.getState().addDrawing(stroke, false);
    });

    socketRef.current.on('delete-stroke', ({ strokeId }) => {
      useBoardStore.getState().deleteDrawing(strokeId, false);
    });

    socketRef.current.on('cursor-move', (cursorData) => {
      useBoardStore.getState().updateCursor(cursorData);
    });

    socketRef.current.on('cursor-leave', ({ socketId }) => {
      useBoardStore.getState().removeCursor(socketId);
    });

    socketRef.current.on('play-snapshot', ({ players, drawings }) => {
      // During playback, sync everyone to the frame
      useBoardStore.setState({ players, drawings });
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  const joinBoard = useCallback((boardId, username) => {
    if (socketRef.current) {
      socketRef.current.emit('join-board', { boardId, username });
      // Make socket available in store for emitting
      useBoardStore.setState({ socket: socketRef.current, boardId });
    }
  }, []);

  return { isConnected, joinBoard, socket: socketRef.current };
};
