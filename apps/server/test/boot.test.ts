import type { INestApplication, INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Client } from '@opensearch-project/opensearch';
import type { Redis } from 'ioredis';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ApiModule } from '@/api.module.js';
import { REDIS } from '@/platform/cache/cache.module.js';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import { WorkerModule } from '@/worker.module.js';

describe('API process', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await NestFactory.create(ApiModule, { logger: false });
    await app.init();
  });
  afterAll(() => app.close());

  it('connects to Postgres, Redis and OpenSearch', async () => {
    expect(app.get(DataSource).isInitialized).toBe(true);
    expect(await app.get<Redis>(REDIS).ping()).toBe('PONG');
    const health = await app.get<Client>(OPENSEARCH).cluster.health();
    expect(['green', 'yellow']).toContain(health.body.status);
  });
});

describe('worker process', () => {
  let worker: INestApplicationContext;

  beforeAll(async () => {
    worker = await NestFactory.createApplicationContext(WorkerModule, { logger: false });
  });
  afterAll(() => worker.close());

  it('starts with the same modules', () => {
    expect(worker.get(DataSource).isInitialized).toBe(true);
  });
});
