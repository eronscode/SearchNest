import { type IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { ImportPolicy } from '@/modules/imports/domain/policy/import.policy.js';
import {
  type ImportResult,
  ImportResultMapper,
} from '@/modules/imports/application/query/get-import/get-import.result.js';
import { creatorNames } from '@/modules/imports/application/query/creator-names.js';
import { ImportRows } from '@/modules/imports/application/query/import-rows.js';
import { ListImportsQuery } from './list-imports.query.js';

@QueryHandler(ListImportsQuery)
export class ListImportsHandler implements IQueryHandler<ListImportsQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({ workspaceId, indexId }: ListImportsQuery): Promise<ImportResult[]> {
    const rows = await ImportRows.withUpload(this.dataSource.manager)
      .where('import.workspace_id = :workspaceId', { workspaceId })
      .andWhere('import.index_id = :indexId', { indexId })
      .orderBy('import.created_at', 'DESC')
      .take(ImportPolicy.LIST_LIMIT)
      .getMany();
    const names = await creatorNames(this.queryBus, rows);
    return rows.map((row) => ImportResultMapper.fromRow(row, names));
  }
}
