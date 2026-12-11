/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The GitHub Pages sub-path applies to builds and `vite preview`; `npm run dev` serves from `/`.
// Override with VITE_BASE (e.g. VITE_BASE=/ for a user/organization site).
// Keyed on `mode`, not `command`: `vite preview` also reports command 'serve'.
export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : (process.env.VITE_BASE ?? '/demo-market/'),
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
