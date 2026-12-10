import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import {
  type ImportResult,
  ImportResultMapper,
} from '@/modules/imports/application/query/get-import/get-import.result.js';
import { ImportRows } from '@/modules/imports/application/query/import-rows.js';
import { ListLatestImportsQuery } from './list-latest-imports.query.js';

@QueryHandler(ListLatestImportsQuery)
export class ListLatestImportsHandler implements IQueryHandler<ListLatestImportsQuery> {
  constructor(private readonly dataSource: DataSource) {}

  async execute({ workspaceId }: ListLatestImportsQuery): Promise<ImportResult[]> {
    const rows = await ImportRows.withUpload(this.dataSource.manager)
      .distinctOn(['import.index_id'])
      .where('import.workspace_id = :workspaceId', { workspaceId })
      .andWhere("import.kind = 'import'")
      .orderBy('import.index_id')
      .addOrderBy('import.created_at', 'DESC')
      .getMany();
    return rows.map(ImportResultMapper.fromRow);
  }
}
