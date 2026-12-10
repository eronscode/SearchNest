import { Command } from '@nestjs/cqrs';

export class ClearStorageCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
