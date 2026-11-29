import { Query } from '@nestjs/cqrs';
import type { IndexResult } from './get-index.result.js';

export class GetIndexQuery extends Query<IndexResult | undefined> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
