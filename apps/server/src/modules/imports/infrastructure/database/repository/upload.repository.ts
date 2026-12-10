import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import type { UploadRepository } from '@/modules/imports/domain/repository/upload.repository.interface.js';
import { UploadEntity } from '@/modules/imports/infrastructure/database/entity/upload.entity.js';
import { UploadMapper } from '@/modules/imports/infrastructure/database/mapper/upload.mapper.js';

@Injectable()
export class UploadRepositoryImpl implements UploadRepository {
  constructor(private readonly transactions: Transactions) {}

  async findById(
    workspaceId: string,
    id: string,
    options: { lock?: boolean } = {},
  ): Promise<Upload | undefined> {
    const row = await this.transactions.manager().findOne(UploadEntity, {
      where: { id, workspaceId },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? UploadMapper.toDomain(row) : undefined;
  }

  async insert(upload: Upload): Promise<void> {
    await this.transactions.manager().insert(UploadEntity, UploadMapper.toPersistence(upload));
  }

  async save(upload: Upload): Promise<void> {
    await this.transactions
      .manager()
      .update(UploadEntity, { id: upload.id }, UploadMapper.toPersistence(upload));
  }

  async deleteForIndex(indexId: string): Promise<void> {
    await this.transactions.manager().delete(UploadEntity, { indexId });
  }
}
