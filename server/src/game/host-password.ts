// Read on every call: main.ts loads .env after this file is imported.
// Without a password set, nobody can host.
export function isHostPassword(password: string): boolean {
  const expected = process.env.HOST_PASSWORD;
  if (!expected) console.error('HOST_PASSWORD is not set, so nobody can host');
  return Boolean(expected) && password.toLowerCase() === expected!.trim().toLowerCase();
}
