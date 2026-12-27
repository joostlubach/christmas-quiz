// Read on every call: main.ts loads .env after this file is imported.
// Without a password set, nobody can host.
export function isHostPassword(password: string, origin?: string): boolean {
  if (isLocal(origin)) return true;
  const expected = process.env.HOST_PASSWORD;
  if (!expected) console.error('HOST_PASSWORD is not set, so nobody can host');
  return Boolean(expected) && password.toLowerCase() === expected!.trim().toLowerCase();
}

// The big screen on the machine that runs the dev server. Phones on the wifi
// come in under its network name, so they do need the password. By origin, as
// Vite's proxy rewrites the host.
function isLocal(origin = ''): boolean {
  return process.env.LOCAL_SERVER === '1' && /^https?:\/\/localhost(:\d+)?$/.test(origin);
}
