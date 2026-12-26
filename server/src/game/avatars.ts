// Filenames (without extension) of images in web/public/players/ that players
// can pick from. The host can add more in the lobby (see extra-players.store.ts).
export const AVATAR_KEYS = [
  'bas',
  'basje',
  'bowie',
  'delta',
  'gerald',
  'gokhan',
  'guus',
  'jaro',
  'jasper',
  'jos',
  'kaya',
  'lau',
  'loes',
  'luu',
  'mark',
  'matthijs',
  'nico',
  'oskar',
  'philipp',
  'pieter',
  'riemer',
  'ruben',
  'sally',
  'sven-b',
  'sven-v',
  'waldemar',
];

// They have an image too, but don't join as players. They can be picked in a top_five.
export const HOST_KEYS = ['casper', 'joost'];

export interface AvatarView {
  key: string;
  name: string;
}

// `sven-b` becomes "Sven B".
export function avatarName(key: string): string {
  return key
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
