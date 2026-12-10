import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { Index } from '@/modules/indexes/domain/entity/index.entity.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { FieldEntity } from '@/modules/indexes/infrastructure/database/entity/field.entity.js';
import { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';
import { IndexMapper } from '@/modules/indexes/infrastructure/database/mapper/index.mapper.js';

@Injectable()
export class IndexRepositoryImpl implements IndexRepository {
  constructor(private readonly transactions: Transactions) {}

  private get manager() {
    return this.transactions.manager();
  }

  async findById(
    workspaceId: string,
    id: string,
    options: { lock?: boolean; includeHidden?: boolean } = {},
  ): Promise<Index | undefined> {
    const row = await this.manager.findOne(IndexEntity, {
      where: { id, workspaceId, ...(!options.includeHidden && { deletedAt: IsNull() }) },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    if (!row) return undefined;
    const fields = await this.manager.findBy(FieldEntity, { indexId: id });
    return IndexMapper.toDomain(row, fields);
  }

  async nameTaken(workspaceId: string, name: string, exceptId?: string): Promise<boolean> {
    const query = this.manager
      .createQueryBuilder(IndexEntity, 'index')
      .where('index.workspace_id = :workspaceId', { workspaceId })
      .andWhere('lower(index.name) = lower(:name)', { name })
      .andWhere('index.deleted_at IS NULL');
    if (exceptId) query.andWhere('index.id <> :exceptId', { exceptId });
    return query.getExists();
  }

  async insert(index: Index): Promise<void> {
    await this.manager.insert(IndexEntity, IndexMapper.toPersistence(index));
  }

  async save(index: Index): Promise<void> {
    await this.manager.update(IndexEntity, { id: index.id }, IndexMapper.toPersistence(index));
  }

  async saveFields(index: Index): Promise<void> {
    await this.manager.delete(FieldEntity, { indexId: index.id });
    if (index.allFields.length === 0) return;
    await this.manager.insert(FieldEntity, IndexMapper.fieldsToPersistence(index));
  }

  async delete(index: Index): Promise<void> {
    await this.manager.delete(IndexEntity, { id: index.id });
  }
}
