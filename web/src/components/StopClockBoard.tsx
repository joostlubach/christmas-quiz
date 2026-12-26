import { useEffect, useRef, useState } from 'react';
import { useCountdown } from './Countdown';
import { t } from '../texts';
import './StopClockBoard.css';

// Player starts their own clock, sees the first seconds, and stops it in the dark.
export function StopClockBoard({
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  startedAt: number | null;
  timeLimitSec: number;
  // In milliseconds.
  onSubmit: (stoppedAtMs: number) => void;
}) {
  const [phase, setPhase] = useState<'idle' | 'running' | 'stopped'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef<number | null>(null);
  const stoppedRef = useRef(false);

  const start = () => {
    startRef.current = performance.now();
    setPhase('running');
  };

  const stop = () => {
    if (startRef.current === null || stoppedRef.current) return;
    stoppedRef.current = true;
    setPhase('stopped');
    onSubmit(Math.round(performance.now() - startRef.current));
  };
  useCountdown(startedAt, timeLimitSec, stop);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = setInterval(() => setElapsedMs(performance.now() - startRef.current!), 100);
    return () => clearInterval(id);
  }, [phase]);

  if (phase === 'running') {
    const dark = elapsedMs >= VISIBLE_MS;
    return (
      <button
        className={`stop-clock-running ${dark ? 'dark' : ''}`}
        // A double tap on start shouldn't stop it again.
        onPointerDown={() => performance.now() - startRef.current! >= VISIBLE_MS && stop()}
      >
        {!dark && <span className="stop-clock-time">{Math.floor(elapsedMs / 1000)}</span>}
        <span>{t(dark ? 'boards.stopClock.stop' : 'boards.stopClock.soon')}</span>
      </button>
    );
  }

  return (
    <div className="stop-clock">
      <div className="stop-clock-bike">🚲</div>
      {phase === 'idle' ? (
        <button className="btn btn-primary stop-clock-start" onClick={start}>
          {t('boards.stopClock.start')}
        </button>
      ) : (
        <p className="subtitle">{t('boards.stopClock.stopped')}</p>
      )}
    </div>
  );
}

// How long the clock shows before it goes dark.
const VISIBLE_MS = 5000;
