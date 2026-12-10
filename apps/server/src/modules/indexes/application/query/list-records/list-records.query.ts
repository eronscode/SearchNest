import { Query } from '@nestjs/cqrs';
import type { RecordPage } from './list-records.result.js';

export class ListRecordsQuery extends Query<RecordPage | undefined> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly search: string | undefined,
    readonly after: string | undefined,
  ) {
    super();
  }
}
