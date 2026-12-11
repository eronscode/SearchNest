import { Command } from '@nestjs/cqrs';
import type { FieldDefinition } from '@/modules/indexes/domain/entity/field.entity.js';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';

export class PlanFieldChangeCommand extends Command<FieldChange[]> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly fieldsVersion: number,
    readonly fields: readonly FieldDefinition[],
  ) {
    super();
  }
}
