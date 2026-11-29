import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { ImportRows } from '@/modules/imports/application/query/import-rows.js';
import { GetImportQuery } from './get-import.query.js';
import { type ImportResult, ImportResultMapper } from './get-import.result.js';

@QueryHandler(GetImportQuery)
export class GetImportHandler implements IQueryHandler<GetImportQuery> {
  constructor(private readonly dataSource: DataSource) {}

  async execute(query: GetImportQuery): Promise<ImportResult | undefined> {
    const row = await ImportRows.withUpload(this.dataSource.manager)
      .where('import.id = :importId', { importId: query.importId })
      .andWhere('import.workspace_id = :workspaceId', { workspaceId: query.workspaceId })
      .andWhere('import.index_id = :indexId', { indexId: query.indexId })
      .getOne();
    return row ? ImportResultMapper.fromRow(row) : undefined;
  }
}
