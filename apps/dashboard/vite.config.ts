import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: Number(loadEnv(mode, process.cwd(), '').DASHBOARD_PORT) || 5173 },
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], passWithNoTests: true },
}));
