import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource, IsNull } from 'typeorm';
import { isId } from '@/shared/ids.js';
import { FieldEntity } from '@/modules/indexes/infrastructure/database/entity/field.entity.js';
import { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { GetIndexQuery } from './get-index.query.js';
import { type IndexResult, IndexResultMapper } from './get-index.result.js';

@QueryHandler(GetIndexQuery)
export class GetIndexHandler implements IQueryHandler<GetIndexQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute({ workspaceId, indexId }: GetIndexQuery): Promise<IndexResult | undefined> {
    if (!isId(indexId)) return undefined;
    const row = await this.dataSource.manager.findOneBy(IndexEntity, {
      id: indexId,
      workspaceId,
      deletedAt: IsNull(),
    });
    if (!row) return undefined;
    const fields = await this.dataSource.manager.findBy(FieldEntity, { indexId });
    const counts = await this.searchIndexes.recordCounts(
      row.status === 'ready' ? [row.searchIndexName] : [],
    );
    return IndexResultMapper.fromRows(row, fields, counts.get(row.searchIndexName) ?? 0);
  }
}
