import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { ImportPolicy } from '@/modules/imports/domain/policy/import.policy.js';
import { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';
import { RejectedRecordEntity } from '@/modules/imports/infrastructure/database/entity/rejected-record.entity.js';
import { ListRejectedRecordsQuery } from './list-rejected-records.query.js';
import type { RejectedRecordPageResult } from './list-rejected-records.result.js';

@QueryHandler(ListRejectedRecordsQuery)
export class ListRejectedRecordsHandler implements IQueryHandler<ListRejectedRecordsQuery> {
  constructor(private readonly dataSource: DataSource) {}

  async execute(query: ListRejectedRecordsQuery): Promise<RejectedRecordPageResult | undefined> {
    const item = await this.dataSource.manager.findOneBy(ImportEntity, {
      id: query.importId,
      workspaceId: query.workspaceId,
      indexId: query.indexId,
    });
    if (!item) return undefined;

    const pageSize = ImportPolicy.REJECTED_PAGE_SIZE;
    const [rows, previewCount] = await this.dataSource.manager.findAndCount(RejectedRecordEntity, {
      where: { importId: item.id },
      order: { rowNumber: 'ASC' },
      skip: (query.page - 1) * pageSize,
      take: pageSize,
    });
    return {
      rejectedRecords: rows.map(({ rowNumber, recordId, field, value, reason }) => ({
        rowNumber,
        recordId,
        field,
        value,
        reason,
      })),
      page: query.page,
      pageSize,
      previewCount,
      totalCount: item.rejectedCount,
    };
  }
}
