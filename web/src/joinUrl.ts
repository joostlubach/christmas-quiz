export function joinUrl(): string {
  const url = new URL('/play', window.location.origin);
  // Phones can't reach the host's localhost.
  if (url.hostname === 'localhost') url.hostname = LAN_HOSTNAME;
  return url.href;
}

const LAN_HOSTNAME = 'ybook.local';
