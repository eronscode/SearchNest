import { Injectable } from '@nestjs/common';
import { In, Not } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { Import, ImportKind } from '@/modules/imports/domain/entity/import.entity.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';
import { ImportMapper } from '@/modules/imports/infrastructure/database/mapper/import.mapper.js';

@Injectable()
export class ImportRepositoryImpl implements ImportRepository {
  constructor(private readonly transactions: Transactions) {}

  async findById(id: string, options: { lock?: boolean } = {}): Promise<Import | undefined> {
    const row = await this.transactions.manager().findOne(ImportEntity, {
      where: { id },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? ImportMapper.toDomain(row) : undefined;
  }

  async findByUploadId(uploadId: string): Promise<Import | undefined> {
    const row = await this.transactions.manager().findOne(ImportEntity, { where: { uploadId } });
    return row ? ImportMapper.toDomain(row) : undefined;
  }

  async hasUnfinished(indexId: string, options: { kind?: ImportKind } = {}): Promise<boolean> {
    return this.transactions.manager().exists(ImportEntity, {
      where: {
        indexId,
        status: In(['queued', 'processing']),
        ...(options.kind && { kind: options.kind }),
      },
    });
  }

  async insert(item: Import): Promise<void> {
    await this.transactions.manager().insert(ImportEntity, ImportMapper.toPersistence(item));
  }

  async save(item: Import): Promise<void> {
    await this.transactions
      .manager()
      .update(ImportEntity, { id: item.id }, ImportMapper.toPersistence(item));
  }

  async deleteForIndex(indexId: string, options: { except?: string } = {}): Promise<void> {
    await this.transactions
      .manager()
      .delete(ImportEntity, { indexId, ...(options.except && { id: Not(options.except) }) });
  }
}
