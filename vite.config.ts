import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import content from './scripts/vite-plugin-content.mjs';

// The build date drives "upcoming vs past" appearances, so server and browser always agree.
const buildDate = process.env.BUILD_DATE ?? new Date().toISOString().slice(0, 10);

export default defineConfig({
  // The site is served from the root of a custom domain (or <user>.github.io), so the base is "/".
  base: '/',
  plugins: [content(), react()],
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  build: {
    assetsInlineLimit: 2048,
  },
});
