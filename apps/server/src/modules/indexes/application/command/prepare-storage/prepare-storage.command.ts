import { Command } from '@nestjs/cqrs';

export class PrepareStorageCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
