import { Command } from '@nestjs/cqrs';

export class StartImportCommand extends Command<{ id: string }> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
    readonly uploadId: string,
    readonly replace = false,
  ) {
    super();
  }
}
