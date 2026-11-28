import preact from '@preact/preset-vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [preact()],
  build: {
    lib: {
      entry: 'src/main.ts',
      formats: ['iife'],
      name: 'Searchnest',
      fileName: () => 'embed.js',
    },
    cssCodeSplit: false,
  },
  test: { environment: 'jsdom', passWithNoTests: true },
});
