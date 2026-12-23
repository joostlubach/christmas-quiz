import { existsSync, readFileSync } from 'fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    https: devCertificate(),
    // Lets phones reach the dev server by the Mac's Bonjour name (e.g. joosts-mac.local).
    allowedHosts: ['.local'],
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});

// From tools/make-cert.sh; without it, the dev server falls back to plain HTTP.
function devCertificate() {
  const cert = new URL('.cert/cert.pem', import.meta.url);
  const key = new URL('.cert/key.pem', import.meta.url);
  if (!existsSync(cert) || !existsSync(key)) return undefined;
  return { cert: readFileSync(cert), key: readFileSync(key) };
}
