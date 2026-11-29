import type { BeforeApplicationShutdown, OnApplicationBootstrap } from '@nestjs/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { Queue, ReceivedMessage } from '@/platform/queues/queue.js';
import { WRITES_QUEUE } from '@/platform/queues/writes-queue.js';
import { ProcessImportCommand } from '@/modules/imports/application/command/process-import/process-import.command.js';
import { readWriteMessage } from '@/modules/imports/domain/message/write-message.js';

const MAX_RECEIVES = 5;
const VISIBILITY_SECONDS = 300;
const HEARTBEAT_MS = 60_000;
const WAIT_SECONDS = 20;
const RETRY_READ_MS = 5_000;

@Injectable()
export class WritesConsumer implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly logger = new Logger(WritesConsumer.name);
  private readonly stopping = new AbortController();
  private loop: Promise<void> | undefined;

  constructor(
    @Inject(WRITES_QUEUE) private readonly queue: Queue,
    @Inject(CONFIG) private readonly config: Config,
    private readonly commandBus: CommandBus,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.config.aws.writesQueueUrl) {
      this.logger.warn('SQS_WRITES_QUEUE_URL is not set; imports will not be processed');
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
      maxMessages: 1,
      waitSeconds,
      visibilitySeconds: VISIBILITY_SECONDS,
      signal: this.stopping.signal,
    });
    for (const message of messages) await this.handle(message);
    return messages.length;
  }

  private async handle({ body, receipt, receiveCount }: ReceivedMessage): Promise<void> {
    const message = readWriteMessage(body);
    if (!message) {
      this.logger.error(`Deleting a writes message it cannot read: ${body.slice(0, 200)}`);
      await this.queue.delete(receipt);
      return;
    }

    const lease = new AbortController();
    const heartbeat = setInterval(() => {
      this.queue.extendVisibility(receipt, VISIBILITY_SECONDS).catch((error: unknown) => {
        this.logger.warn(`Extending a writes message failed; stopping its run: ${String(error)}`);
        lease.abort(error);
      });
    }, HEARTBEAT_MS);
    try {
      await this.commandBus.execute(
        new ProcessImportCommand(message.importId, {
          lastAttempt: receiveCount >= MAX_RECEIVES,
          signal: AbortSignal.any([lease.signal, this.stopping.signal]),
        }),
      );
      await this.queue.delete(receipt);
    } catch (error) {
      this.logger.error(`Processing a writes message failed; it will be retried: ${String(error)}`);
      if (this.stopping.signal.aborted && !lease.signal.aborted) await this.release(receipt);
    } finally {
      clearInterval(heartbeat);
    }
  }

  private async release(receipt: string): Promise<void> {
    await this.queue.extendVisibility(receipt, 0).catch((error: unknown) => {
      this.logger.warn(`Releasing a writes message failed: ${String(error)}`);
    });
  }

  private async poll(): Promise<void> {
    while (!this.stopping.signal.aborted) {
      try {
        await this.processOnce(WAIT_SECONDS);
      } catch (error) {
        if (this.stopping.signal.aborted) return;
        this.logger.error(`Reading the writes queue failed: ${String(error)}`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_READ_MS));
      }
    }
  }
}
