export function avatarSrc(key: string): string {
  return isExtraPlayer(key) ? `/api/avatars/${key}/photo` : `/players/${key}.jpg`;
}

// `sven-b` becomes "Sven B".
export function avatarName(key: string): string {
  if (isExtraPlayer(key)) return '';
  return key
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

// Added by the host in the lobby.
export function isExtraPlayer(key: string): boolean {
  return key.startsWith('extra-');
}
