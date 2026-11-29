import type { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';
import type { OutboxEntity } from '@/modules/imports/infrastructure/database/entity/outbox.entity.js';

export const OutboxMapper = {
  toPersistence(message: OutboxMessage): Partial<OutboxEntity> {
    return {
      messageGroupId: message.messageGroupId,
      deduplicationId: message.deduplicationId,
      body: message.body,
    };
  },
};
