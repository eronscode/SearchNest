import { Query } from '@nestjs/cqrs';
import type { RejectedRecordPageResult } from './list-rejected-records.result.js';

export class ListRejectedRecordsQuery extends Query<RejectedRecordPageResult | undefined> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly importId: string,
    readonly page: number,
  ) {
    super();
  }
}
