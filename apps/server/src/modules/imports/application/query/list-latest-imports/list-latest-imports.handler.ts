import { type IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import {
  type ImportResult,
  ImportResultMapper,
} from '@/modules/imports/application/query/get-import/get-import.result.js';
import { creatorNames } from '@/modules/imports/application/query/creator-names.js';
import { ImportRows } from '@/modules/imports/application/query/import-rows.js';
import { ListLatestImportsQuery } from './list-latest-imports.query.js';

@QueryHandler(ListLatestImportsQuery)
export class ListLatestImportsHandler implements IQueryHandler<ListLatestImportsQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({ workspaceId }: ListLatestImportsQuery): Promise<ImportResult[]> {
    const rows = await ImportRows.withUpload(this.dataSource.manager)
      .distinctOn(['import.index_id'])
      .where('import.workspace_id = :workspaceId', { workspaceId })
      .andWhere("import.kind = 'import'")
      .orderBy('import.index_id')
      .addOrderBy('import.created_at', 'DESC')
      .getMany();
    const names = await creatorNames(this.queryBus, rows);
    return rows.map((row) => ImportResultMapper.fromRow(row, names));
  }
}
