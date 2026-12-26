import { existsSync, readdirSync, readFileSync } from 'fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: { __PUBLIC_IMAGES__: JSON.stringify(publicImages()) },
  server: {
    port: 5180,
    strictPort: true,
    https: devCertificate(),
    // Lets phones reach the dev server by the Mac's Bonjour name (e.g. joosts-mac.local).
    allowedHosts: ['.local'],
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});

// For the big screen to preload. The SVGs are only sources, never shown.
function publicImages() {
  return ['theme', 'images', 'players'].flatMap((dir) =>
    readdirSync(new URL(`public/${dir}`, import.meta.url))
      .filter((file) => /\.(jpe?g|png|webp)$/.test(file))
      .map((file) => `/${dir}/${file}`),
  );
}

// From tools/make-cert.sh; without it, the dev server falls back to plain HTTP.
function devCertificate() {
  const cert = new URL('.cert/cert.pem', import.meta.url);
  const key = new URL('.cert/key.pem', import.meta.url);
  if (!existsSync(cert) || !existsSync(key)) return undefined;
  return { cert: readFileSync(cert), key: readFileSync(key) };
}
