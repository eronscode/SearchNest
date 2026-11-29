import type { BeforeApplicationShutdown, OnApplicationBootstrap } from '@nestjs/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { OutboxRelay } from '@/modules/imports/infrastructure/outbox/outbox-relay.js';

const INTERVAL_MS = 1_000;
const CLEANUP_EVERY_MS = 60 * 60 * 1000;
const KEEP_SENT_DAYS = 7;

@Injectable()
export class OutboxRelayJob implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly logger = new Logger(OutboxRelayJob.name);
  private running = false;
  private loop: Promise<void> | undefined;

  constructor(
    private readonly relay: OutboxRelay,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.config.aws.writesQueueUrl) return;
    this.running = true;
    this.loop = this.run();
  }

  async beforeApplicationShutdown(): Promise<void> {
    this.running = false;
    await this.loop;
  }

  private async run(): Promise<void> {
    let lastCleanup = 0;
    while (this.running) {
      try {
        const sent = await this.relay.relayOnce();
        if (Date.now() - lastCleanup > CLEANUP_EVERY_MS) {
          await this.relay.deleteSent(KEEP_SENT_DAYS);
          lastCleanup = Date.now();
        }
        if (sent > 0) continue;
      } catch (error) {
        this.logger.error(`Relaying the outbox failed: ${String(error)}`);
      }
      await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
    }
  }
}
