// Mirrors server/src/game/stop-clock.ts.
export function scoreStopClock(
  stoppedAtMs: number,
  { targetSec, maxEarlySec }: { targetSec: number; maxEarlySec: number },
): { share: number; correct: boolean } {
  const earlyMs = targetSec * 1000 - stoppedAtMs;
  if (earlyMs < 0) return { share: 0, correct: false };
  return { share: Math.max(0, 1 - earlyMs / (maxEarlySec * 1000)), correct: earlyMs <= SPOT_ON_MS };
}

const SPOT_ON_MS = 500;

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}
