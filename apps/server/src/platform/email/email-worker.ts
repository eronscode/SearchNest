import type { BeforeApplicationShutdown, OnApplicationBootstrap } from '@nestjs/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Queue } from '@/platform/queues/queue.js';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { EmailMessage } from './email-message.js';
import { EMAILS_QUEUE } from './email-queue.js';
import type { EmailProvider } from './providers/email-provider.js';

export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER');

@Injectable()
export class EmailWorker implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly logger = new Logger(EmailWorker.name);
  private readonly stopping = new AbortController();
  private loop: Promise<void> | undefined;

  constructor(
    @Inject(EMAILS_QUEUE) private readonly queue: Queue,
    @Inject(EMAIL_PROVIDER) private readonly provider: EmailProvider,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.config.aws.emailsQueueUrl) {
      this.logger.warn('SQS_EMAILS_QUEUE_URL is not set; emails will not be sent');
      return;
    }
    this.loop = this.poll();
  }

  async beforeApplicationShutdown(): Promise<void> {
    this.stopping.abort();
    await this.loop;
  }

  async processOnce(waitSeconds: number): Promise<number> {
    const messages = await this.queue.receive({
      maxMessages: 10,
      waitSeconds,
      signal: this.stopping.signal,
    });
    for (const { body, receipt } of messages) {
      try {
        await this.provider.send(JSON.parse(body) as EmailMessage);
        await this.queue.delete(receipt);
      } catch (error) {
        this.logger.error(`Sending email failed; it will be retried: ${String(error)}`);
      }
    }
    return messages.length;
  }

  private async poll(): Promise<void> {
    while (!this.stopping.signal.aborted) {
      try {
        await this.processOnce(20);
      } catch (error) {
        if (this.stopping.signal.aborted) return;
        this.logger.error(`Reading the emails queue failed: ${String(error)}`);
        await new Promise((resolve) => setTimeout(resolve, 5_000));
      }
    }
  }
}
