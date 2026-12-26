// Mirrors server/src/game/pour.ts.
export function scorePour(poured: number[], recipe: number[]): { share: number; correct: boolean } {
  const credit = recipe.map((ml, i) => Math.max(0, 1 - Math.abs((poured[i] ?? 0) - ml) / ml));
  const share = credit.reduce((sum, c) => sum + c, 0) / recipe.length;
  return { share, correct: share >= SPOT_ON_SHARE };
}

const SPOT_ON_SHARE = 0.9;
