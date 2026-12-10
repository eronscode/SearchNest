import { Command } from '@nestjs/cqrs';
import type { FieldType } from '@searchnest/fields';

export type ImportFieldDefinition = { name: string; type: FieldType; isPrimaryKey: boolean };

export class StartImportCommand extends Command<{ id: string }> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
    readonly uploadId: string,
    readonly replace = false,
    readonly fields?: readonly ImportFieldDefinition[],
  ) {
    super();
  }
}
