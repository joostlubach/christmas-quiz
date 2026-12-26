import { PourIngredient } from './types';

// Scores a drink, in ml per ingredient. Each ingredient counts equally, and is
// worth nothing when left out or doubled.
export function scorePour(poured: number[], ingredients: Pick<PourIngredient, 'ml'>[]): { share: number; correct: boolean } {
  const credit = ingredients.map(({ ml }, i) => Math.max(0, 1 - Math.abs((poured[i] ?? 0) - ml) / ml));
  const share = credit.reduce((sum, c) => sum + c, 0) / ingredients.length;
  return { share, correct: share >= SPOT_ON_SHARE };
}

// By eye, so nobody gets it to the millilitre.
const SPOT_ON_SHARE = 0.9;
