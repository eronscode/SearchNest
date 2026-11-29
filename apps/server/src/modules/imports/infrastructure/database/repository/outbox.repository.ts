import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';
import type { OutboxRepository } from '@/modules/imports/domain/repository/outbox.repository.interface.js';
import { OutboxEntity } from '@/modules/imports/infrastructure/database/entity/outbox.entity.js';
import { OutboxMapper } from '@/modules/imports/infrastructure/database/mapper/outbox.mapper.js';

const OUTBOX_GROUP_LOCK = 4_243_002;

@Injectable()
export class OutboxRepositoryImpl implements OutboxRepository {
  constructor(private readonly transactions: Transactions) {}

  async add(message: OutboxMessage): Promise<void> {
    const manager = this.transactions.manager();
    await manager.query('SELECT pg_advisory_xact_lock($1, hashtext($2))', [
      OUTBOX_GROUP_LOCK,
      message.messageGroupId,
    ]);
    await manager.insert(OutboxEntity, OutboxMapper.toPersistence(message));
  }
}
