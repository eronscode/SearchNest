import { Command } from '@nestjs/cqrs';
import type { FieldDefinition } from '@/modules/indexes/domain/entity/field.entity.js';

export class ConfirmFieldsCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly fields: readonly FieldDefinition[],
  ) {
    super();
  }
}
