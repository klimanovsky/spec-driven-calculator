import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/ — no deprecated `esbuild` / `build.rollupOptions` options (ADR-0002).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // NFR-24 / Q-5: GitHub Pages serves the app at `/<repo>/`. CI sets VITE_BASE for the Pages build
  // only; local, e2e and Docker builds keep `/`. https://vite.dev/guide/static-deploy#github-pages
  base: process.env.VITE_BASE ?? '/',
});
