import type { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';

export interface OutboxRepository {
  add(message: OutboxMessage): Promise<void>;
}
