import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { UnknownField } from '@/modules/indexes/domain/entity/unknown-field.entity.js';
import type { UnknownFieldRepository } from '@/modules/indexes/domain/repository/unknown-field.repository.interface.js';
import { UnknownFieldEntity } from '@/modules/indexes/infrastructure/database/entity/unknown-field.entity.js';
import { UnknownFieldMapper } from '@/modules/indexes/infrastructure/database/mapper/unknown-field.mapper.js';

@Injectable()
export class UnknownFieldRepositoryImpl implements UnknownFieldRepository {
  constructor(private readonly transactions: Transactions) {}

  async findByNames(
    indexId: string,
    names: readonly string[],
    options: { lock?: boolean } = {},
  ): Promise<UnknownField[]> {
    if (names.length === 0) return [];
    const rows = await this.transactions.manager().find(UnknownFieldEntity, {
      where: { indexId, name: In([...names]) },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return rows.map(UnknownFieldMapper.toDomain);
  }

  async save(fields: readonly UnknownField[]): Promise<void> {
    if (fields.length === 0) return;
    await this.transactions
      .manager()
      .upsert(UnknownFieldEntity, fields.map(UnknownFieldMapper.toPersistence), ['id']);
  }
}
