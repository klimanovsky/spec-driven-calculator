import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/ — no deprecated `esbuild` / `build.rollupOptions` options (ADR-0002).
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
