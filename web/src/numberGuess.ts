// Mirrors server/src/game/number-guess.ts.
export function scoreNumberGuess(guess: number, correct: number, maxOff: number): number {
  return Math.max(0, 1 - Math.abs(guess - correct) / maxOff);
}
