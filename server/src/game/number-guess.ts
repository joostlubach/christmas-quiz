// Full points when spot on, a tenth less per step off when `maxOff` is 10, nothing from `maxOff` off.
export function scoreNumberGuess(guess: number, correct: number, maxOff: number): number {
  return Math.max(0, 1 - Math.abs(guess - correct) / maxOff);
}
