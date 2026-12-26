import { SwipeCard } from './types';

// How many cards were swiped to the right side. A card not swiped is wrong.
export function countRightSwipes(swipes: number[], cards: SwipeCard[]): number {
  return cards.filter((card, i) => swipes[i] === card.side).length;
}
