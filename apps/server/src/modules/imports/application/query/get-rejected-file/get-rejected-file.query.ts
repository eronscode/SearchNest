import { Query } from '@nestjs/cqrs';
import type { RejectedFileResult } from './get-rejected-file.result.js';

export class GetRejectedFileQuery extends Query<RejectedFileResult> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly importId: string,
  ) {
    super();
  }
}
