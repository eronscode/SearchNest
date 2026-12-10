import { Command } from '@nestjs/cqrs';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';

export class PrepareFieldChangeCommand extends Command<{ rebuild: boolean }> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly jobId: string,
    readonly changes: readonly FieldChange[],
  ) {
    super();
  }
}
