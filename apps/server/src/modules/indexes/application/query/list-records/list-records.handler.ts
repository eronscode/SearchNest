import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource, IsNull } from 'typeorm';
import { isId } from '@/shared/ids.js';
import { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { ListRecordsQuery } from './list-records.query.js';
import type { RecordPage } from './list-records.result.js';

const PAGE_SIZE = 100;

const encodeCursor = (sort: readonly unknown[]): string =>
  Buffer.from(JSON.stringify(sort)).toString('base64url');

const decodeCursor = (cursor: string | undefined): unknown[] | undefined => {
  if (!cursor) return undefined;
  try {
    const sort: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString());
    return Array.isArray(sort) ? sort : undefined;
  } catch {
    return undefined;
  }
};

@QueryHandler(ListRecordsQuery)
export class ListRecordsHandler implements IQueryHandler<ListRecordsQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute({
    workspaceId,
    indexId,
    search,
    after,
  }: ListRecordsQuery): Promise<RecordPage | undefined> {
    if (!isId(indexId)) return undefined;
    const row = await this.dataSource.manager.findOneBy(IndexEntity, {
      id: indexId,
      workspaceId,
      deletedAt: IsNull(),
    });
    if (!row) return undefined;
    if (row.status !== 'ready') return { records: [], total: 0, next: null };

    const page = await this.searchIndexes.browse(row.searchIndexName, {
      search: search || undefined,
      after: decodeCursor(after),
      size: PAGE_SIZE,
    });
    const last = page.hits.at(-1);
    return {
      records: page.hits.map((hit) => ({ id: hit.id, values: hit.source })),
      total: page.total,
      next: last && page.hits.length === PAGE_SIZE ? encodeCursor(last.sort) : null,
    };
  }
}
