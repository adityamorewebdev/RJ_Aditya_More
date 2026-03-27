import { useState, useEffect, useRef } from 'react';

export function useTimer({ duration, onTick, onComplete, running }) {
  const [timeRemaining, setTimeRemaining] = useState(duration);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(intervalRef.current);
          onComplete();
          return 0;
        }
        onTick(next);
        return next;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [running]);

  function resetTimer() {
    clearInterval(intervalRef.current);
    setTimeRemaining(duration);
  }

  return { timeRemaining, resetTimer };
}
