import { Command } from '@nestjs/cqrs';
import type { ImportFieldDefinition } from '@/modules/imports/application/command/start-import/start-import.command.js';

export class ChangeFieldsCommand extends Command<{ id: string } | null> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
    readonly fieldsVersion: number,
    readonly fields: readonly ImportFieldDefinition[],
  ) {
    super();
  }
}
