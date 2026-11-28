import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5180 },
  build: {
    rollupOptions: { input: { home: 'index.html', search: 'search.html' } },
  },
});
