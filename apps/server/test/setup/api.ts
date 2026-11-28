import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { configureApi } from '@/api.js';
import { ApiModule } from '@/api.module.js';
import { InMemoryQueue } from '@test/fakes/in-memory-queue.js';
import type { EmailMessage } from '@/platform/email/email-message.js';
import { EMAILS_QUEUE } from '@/platform/email/email-queue.js';

export type TestApi = {
  app: NestExpressApplication;
  emails: InMemoryQueue;
  sentEmails: () => EmailMessage[];
};

export async function startTestApi(): Promise<TestApi> {
  const emails = new InMemoryQueue();
  const moduleRef = await Test.createTestingModule({ imports: [ApiModule] })
    .overrideProvider(EMAILS_QUEUE)
    .useValue(emails)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApi(app);
  await app.init();
  return {
    app,
    emails,
    sentEmails: () => emails.bodies().map((body) => JSON.parse(body) as EmailMessage),
  };
}

export async function resetAccounts(api: TestApi): Promise<void> {
  const dataSource = api.app.get(DataSource);
  await dataSource.query('DELETE FROM accounts.workspaces');
  await dataSource.query('DELETE FROM accounts.members');
}
