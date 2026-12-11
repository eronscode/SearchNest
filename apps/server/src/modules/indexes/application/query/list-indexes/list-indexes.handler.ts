import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource, In, IsNull } from 'typeorm';
import { FieldEntity } from '@/modules/indexes/infrastructure/database/entity/field.entity.js';
import { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import {
  type IndexResult,
  IndexResultMapper,
} from '@/modules/indexes/application/query/get-index/get-index.result.js';
import { ListIndexesQuery } from './list-indexes.query.js';

@QueryHandler(ListIndexesQuery)
export class ListIndexesHandler implements IQueryHandler<ListIndexesQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute({ workspaceId }: ListIndexesQuery): Promise<IndexResult[]> {
    const rows = await this.dataSource.manager.find(IndexEntity, {
      where: { workspaceId, deletedAt: IsNull() },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    if (rows.length === 0) return [];
    const fields = await this.dataSource.manager.findBy(FieldEntity, {
      indexId: In(rows.map((row) => row.id)),
    });
    const counts = await this.searchIndexes.recordCounts(
      rows.filter((row) => row.status === 'ready').map((row) => row.searchIndexName),
    );
    return rows.map((row) =>
      IndexResultMapper.fromRows(
        row,
        fields.filter((field) => field.indexId === row.id),
        counts.get(row.searchIndexName) ?? 0,
      ),
    );
  }
}
