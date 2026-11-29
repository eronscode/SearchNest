import { fileURLToPath } from 'node:url';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: use the environment and the defaults below.
}

function testDatabaseUrl(url: string): string {
  const database = new URL(url);
  database.pathname = `${database.pathname}_test`;
  return database.toString();
}

function testRedisUrl(url: string): string {
  const redis = new URL(url);
  redis.pathname = '/1';
  return redis.toString();
}

const env = {
  DATABASE_URL: testDatabaseUrl(
    process.env.DATABASE_URL ?? 'postgres://searchnest:searchnest@localhost:5432/searchnest',
  ),
  REDIS_URL: testRedisUrl(process.env.REDIS_URL ?? 'redis://localhost:6379'),
  OPENSEARCH_URL: process.env.OPENSEARCH_URL ?? 'http://localhost:9200',
  OPENSEARCH_INDEX_PREFIX: 'searchnest-test',
  SQS_WRITES_QUEUE_URL: '',
  SQS_EMAILS_QUEUE_URL: '',
  S3_UPLOADS_BUCKET: '',
  MAX_UPLOAD_BYTES: String(1024 * 1024),
  JWT_SECRET: 'test-secret-that-is-at-least-32-characters',
  EMAIL_PROVIDER: 'log',
};
Object.assign(process.env, env);

// SWC compiles the tests so NestJS decorators keep their metadata.
export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
      jsc: { transform: { react: { runtime: 'automatic' } } },
    }),
  ],
  resolve: {
    alias: {
      '@test': fileURLToPath(new URL('./test', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    env,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/modules/*/tests/unit/**/*.spec.ts', 'test/unit/**/*.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: [
            'src/modules/*/tests/integration/**/*.test.ts',
            'test/integration/**/*.test.ts',
          ],
          globalSetup: ['test/setup/migrate.ts'],
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
