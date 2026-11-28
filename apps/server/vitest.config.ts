import { fileURLToPath } from 'node:url';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC compiles the tests so NestJS decorators keep their metadata.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    env: {
      DATABASE_URL:
        process.env.DATABASE_URL ?? 'postgres://searchnest:searchnest@localhost:5432/searchnest',
      REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',
      OPENSEARCH_URL: process.env.OPENSEARCH_URL ?? 'http://localhost:9200',
    },
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.spec.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['test/**/*.test.ts', 'src/modules/*/tests/**/*.test.ts'],
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
