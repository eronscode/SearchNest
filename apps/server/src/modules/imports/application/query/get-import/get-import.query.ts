import { Query } from '@nestjs/cqrs';
import type { ImportResult } from './get-import.result.js';

export class GetImportQuery extends Query<ImportResult | undefined> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly importId: string,
  ) {
    super();
  }
}
