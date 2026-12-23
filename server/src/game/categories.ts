import { Category } from './types';

// Each category gets a splash screen on the big screen before its first
// question. Without an image or video, the splash shows the emoji instead.
// A question picks its category by key, e.g. `category: 'act1'`. The
// standings come up at the end of each one.
export const CATEGORIES = {
  act1: { title: 'Act 1 · Meet Joey & Mary', emoji: '🎄' },
  act2: { title: "Act 2 · Amsterdam's harsh", emoji: '🚲' },
  act3: { title: 'Act 3 · Everything falls into place', emoji: '⭐' },
} satisfies Record<string, Category>;

export type CategoryKey = keyof typeof CATEGORIES;
