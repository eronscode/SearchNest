import { Command } from '@nestjs/cqrs';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';

export type RebuildRecordsResult = {
  total: number;
  processed: number;
  rewritten: number;
  failed: number;
  cleared: Record<string, number>;
  next: unknown[] | null;
};

export class RebuildRecordsCommand extends Command<RebuildRecordsResult> {
  static readonly BATCH_SIZE = 1000;

  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly jobId: string,
    readonly changes: readonly FieldChange[],
    readonly after: unknown[] | null,
  ) {
    super();
  }
}
