import { StopClockQuestion } from './types';

// Scores a stopped clock: more the closer to the target, nothing past it.
export function scoreStopClock(
  stoppedAtMs: number,
  { targetSec, maxEarlySec }: Pick<StopClockQuestion, 'targetSec' | 'maxEarlySec'>,
): { share: number; correct: boolean } {
  const earlyMs = targetSec * 1000 - stoppedAtMs;
  if (earlyMs < 0) return { share: 0, correct: false };
  return { share: Math.max(0, 1 - earlyMs / (maxEarlySec * 1000)), correct: earlyMs <= SPOT_ON_MS };
}

const SPOT_ON_MS = 500;
