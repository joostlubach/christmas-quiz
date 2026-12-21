import { Category } from './types';

// Each category gets a splash screen on the big screen before its first
// question. Without an image or video, the splash shows the emoji instead.
export const CATEGORIES = {
  trivia: { title: 'Christmas trivia', emoji: '🎄' },
  music: { title: 'Christmas carols', emoji: '🎶', videoUrl: '/images/dance.mp4', backdrop: 'music' },
  food: { title: 'Christmas dinner', emoji: '🦃' },
  movies: { title: 'Christmas movies', emoji: '🎬' },
  gifts: { title: 'Presents', emoji: '🎁' },
} satisfies Record<string, Category>;

export type CategoryKey = keyof typeof CATEGORIES;
