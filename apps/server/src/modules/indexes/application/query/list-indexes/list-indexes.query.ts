import { Query } from '@nestjs/cqrs';
import type { IndexResult } from '@/modules/indexes/application/query/get-index/get-index.result.js';

export class ListIndexesQuery extends Query<IndexResult[]> {
  constructor(readonly workspaceId: string) {
    super();
  }
}
