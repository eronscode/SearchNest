import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Queue } from '@/platform/queues/queue.js';
import { WRITES_QUEUE } from '@/platform/queues/writes-queue.js';

type OutboxRow = {
  id: string;
  message_group_id: string;
  deduplication_id: string;
  body: unknown;
  attempts: number;
  due: boolean;
};

const RELAY_LOCK = 4_243_001;
const BATCH_SIZE = 100;
const MAX_RETRY_DELAY_SECONDS = 300;

@Injectable()
export class OutboxRelay {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(WRITES_QUEUE) private readonly queue: Queue,
  ) {}

  relayOnce(): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      const [lock] = await manager.query<{ locked: boolean }[]>(
        'SELECT pg_try_advisory_xact_lock($1) AS locked',
        [RELAY_LOCK],
      );
      if (!lock?.locked) return 0;

      const rows = await manager.query<OutboxRow[]>(
        `SELECT id, message_group_id, deduplication_id, body, attempts, next_attempt_at <= now() AS due
         FROM imports.outbox WHERE sent_at IS NULL ORDER BY id LIMIT $1`,
        [BATCH_SIZE],
      );

      const blocked = new Set<string>();
      let sent = 0;
      for (const row of rows) {
        if (blocked.has(row.message_group_id)) continue;
        if (!row.due) {
          blocked.add(row.message_group_id);
          continue;
        }
        try {
          await this.queue.send(JSON.stringify(row.body), {
            groupId: row.message_group_id,
            deduplicationId: row.deduplication_id,
          });
          await manager.query(
            'UPDATE imports.outbox SET sent_at = now(), attempts = attempts + 1 WHERE id = $1',
            [row.id],
          );
          sent++;
        } catch (error) {
          blocked.add(row.message_group_id);
          await manager.query(
            `UPDATE imports.outbox SET attempts = attempts + 1, last_error = $2,
             next_attempt_at = now() + make_interval(secs => $3) WHERE id = $1`,
            [
              row.id,
              String(error).slice(0, 1000),
              Math.min(2 ** row.attempts, MAX_RETRY_DELAY_SECONDS),
            ],
          );
        }
      }
      return sent;
    });
  }

  async deleteSent(olderThanDays: number): Promise<void> {
    await this.dataSource.query(
      'DELETE FROM imports.outbox WHERE sent_at < now() - make_interval(days => $1)',
      [olderThanDays],
    );
  }
}
