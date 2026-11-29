import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { RejectedRecord } from '@/modules/imports/domain/entity/rejected-record.entity.js';
import type { RejectedRecordRepository } from '@/modules/imports/domain/repository/rejected-record.repository.interface.js';
import { RejectedRecordEntity } from '@/modules/imports/infrastructure/database/entity/rejected-record.entity.js';
import { RejectedRecordMapper } from '@/modules/imports/infrastructure/database/mapper/rejected-record.mapper.js';

@Injectable()
export class RejectedRecordRepositoryImpl implements RejectedRecordRepository {
  constructor(private readonly transactions: Transactions) {}

  async add(records: readonly RejectedRecord[]): Promise<void> {
    if (records.length === 0) return;
    await this.transactions
      .manager()
      .insert(RejectedRecordEntity, records.map(RejectedRecordMapper.toPersistence));
  }

  async deleteForImport(importId: string): Promise<void> {
    await this.transactions.manager().delete(RejectedRecordEntity, { importId });
  }
}
