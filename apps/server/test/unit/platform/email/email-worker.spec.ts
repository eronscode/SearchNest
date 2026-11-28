import { describe, expect, it } from 'vitest';
import type { Config } from '@/platform/config/config.js';
import { InMemoryQueue } from '@test/fakes/in-memory-queue.js';
import type { EmailMessage } from '@/platform/email/email-message.js';
import { EmailWorker } from '@/platform/email/email-worker.js';
import { InMemoryEmailProvider } from '@test/fakes/in-memory-email-provider.js';
import type { EmailProvider } from '@/platform/email/providers/email-provider.js';

const config = { aws: { emailsQueueUrl: 'queue' } } as Config;
const message: EmailMessage = {
  id: '1',
  to: 'a@example.com',
  subject: 'Hi',
  html: '<p>Hi</p>',
  text: 'Hi',
};

describe('EmailWorker', () => {
  it('sends each queued email through the provider and removes it from the queue', async () => {
    const queue = new InMemoryQueue();
    const provider = new InMemoryEmailProvider();
    await queue.send(JSON.stringify(message));

    await new EmailWorker(queue, provider, config).processOnce(0);

    expect(provider.sent).toEqual([message]);
    expect(queue.bodies()).toEqual([]);
  });

  it('keeps an email in the queue when sending fails, so it is retried', async () => {
    const queue = new InMemoryQueue();
    const failing: EmailProvider = { send: () => Promise.reject(new Error('provider down')) };
    await queue.send(JSON.stringify(message));

    await new EmailWorker(queue, failing, config).processOnce(0);

    expect(queue.bodies()).toHaveLength(1);
  });
});
