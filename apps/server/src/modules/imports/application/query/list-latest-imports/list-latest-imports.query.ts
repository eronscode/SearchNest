import { Query } from '@nestjs/cqrs';
import type { ImportResult } from '@/modules/imports/application/query/get-import/get-import.result.js';

export class ListLatestImportsQuery extends Query<ImportResult[]> {
  constructor(readonly workspaceId: string) {
    super();
  }
}
