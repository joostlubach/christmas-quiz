import { Category } from './types';

// Each category gets a splash screen on the big screen before its first
// question. Without an image or video, the splash shows the emoji instead.
// A question picks its category by key, e.g. `category: 'wonder'`.
export const CATEGORIES = {
  wonder: { title: 'The wonder of Christmas', emoji: '✨' },
  year: { title: 'Our year 2026', emoji: '📅' },
  news: { title: 'Current affairs', emoji: '📰' },
  music: { title: 'Caroling', emoji: '🎶', backdrop: 'music' },
  religion: { title: 'Religion and other bullshit', emoji: '🙏' },
} satisfies Record<string, Category>;

export type CategoryKey = keyof typeof CATEGORIES;
