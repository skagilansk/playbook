import { useRef, useCallback } from 'react';

export function useThrottle(callback, limit) {
  const lastCall = useRef(0);
  
  return useCallback((...args) => {
    const now = Date.now();
    if (now - lastCall.current >= limit) {
      lastCall.current = now;
      callback(...args);
    }
  }, [callback, limit]);
}
