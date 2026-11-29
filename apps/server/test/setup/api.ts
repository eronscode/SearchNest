import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { Client } from '@opensearch-project/opensearch';
import { DataSource } from 'typeorm';
import { configureApi } from '@/api.js';
import { ApiModule } from '@/api.module.js';
import { OutboxRelay, WritesConsumer } from '@/modules/imports/index.js';
import { workerModules } from '@/modules.js';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { EmailMessage } from '@/platform/email/email-message.js';
import { EMAILS_QUEUE } from '@/platform/email/email-queue.js';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import { WRITES_QUEUE } from '@/platform/queues/writes-queue.js';
import { FILE_STORAGE } from '@/platform/storage/file-storage.js';
import { InMemoryQueue } from '@test/fakes/in-memory-queue.js';
import { InMemoryStorage } from '@test/fakes/in-memory-storage.js';

export type TestApi = {
  app: NestExpressApplication;
  emails: InMemoryQueue;
  writes: InMemoryQueue;
  storage: InMemoryStorage;
  sentEmails: () => EmailMessage[];
  runWorker: () => Promise<void>;
};

export async function startTestApi(): Promise<TestApi> {
  const emails = new InMemoryQueue();
  const writes = new InMemoryQueue();
  const storage = new InMemoryStorage();
  const moduleRef = await Test.createTestingModule({ imports: [ApiModule, ...workerModules] })
    .overrideProvider(EMAILS_QUEUE)
    .useValue(emails)
    .overrideProvider(WRITES_QUEUE)
    .useValue(writes)
    .overrideProvider(FILE_STORAGE)
    .useValue(storage)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApi(app);
  await app.init();

  const searchIndexes = `${app.get<Config>(CONFIG).opensearchIndexPrefix}-*`;
  const runWorker = async () => {
    const relay = app.get(OutboxRelay);
    const consumer = app.get(WritesConsumer);
    let busy = true;
    while (busy) {
      const relayed = await relay.relayOnce();
      const processed = await consumer.processOnce(0);
      busy = relayed + processed > 0;
    }
    await app.get<Client>(OPENSEARCH).indices.refresh({ index: searchIndexes });
  };

  return {
    app,
    emails,
    writes,
    storage,
    sentEmails: () => emails.bodies().map((body) => JSON.parse(body) as EmailMessage),
    runWorker,
  };
}

export async function resetAccounts(api: TestApi): Promise<void> {
  const dataSource = api.app.get(DataSource);
  await dataSource.query('DELETE FROM accounts.workspaces');
  await dataSource.query('DELETE FROM accounts.members');
}

export async function resetIndexesAndImports(api: TestApi): Promise<void> {
  const dataSource = api.app.get(DataSource);
  const prefix = api.app.get<Config>(CONFIG).opensearchIndexPrefix;
  await dataSource.query('DELETE FROM imports.outbox');
  await dataSource.query('DELETE FROM imports.imports');
  await dataSource.query('DELETE FROM imports.uploads');
  await dataSource.query('DELETE FROM indexes.indexes');
  await api.app
    .get<Client>(OPENSEARCH)
    .indices.delete({ index: `${prefix}-*`, ignore_unavailable: true });
  api.writes.clear();
  api.storage.clear();
}
