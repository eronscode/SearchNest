import { Command } from '@nestjs/cqrs';

export class PurgeIndexCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
