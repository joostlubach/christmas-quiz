// Filenames (without extension) of images in web/public/players/ that players
// can pick from. Joost has an image too (he shows up in questions) but hosts,
// so he can't join. The host can add more in the lobby (see extra-players.store.ts).
export const AVATAR_KEYS = [
  'bas',
  'casper',
  'delta',
  'gokhan',
  'guus',
  'jaro',
  'jasper',
  'jos',
  'lau',
  'loes',
  'lucas',
  'mark',
  'matthijs',
  'nico',
  'philipp',
  'pieter',
  'riemer',
  'ruben',
  'sally',
  'sven-b',
  'sven-v',
  'waldemar',
];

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
