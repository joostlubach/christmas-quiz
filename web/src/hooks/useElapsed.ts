import { useEffect, useState } from 'react';

// Milliseconds since mount, per animation frame, until `duration`.
export function useElapsed(duration: number): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const ms = Math.max(0, Math.min(duration, now - start));
      setElapsed(ms);
      if (ms < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  return elapsed;
}
