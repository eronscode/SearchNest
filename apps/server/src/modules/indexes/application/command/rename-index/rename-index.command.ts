import { Command } from '@nestjs/cqrs';

export class RenameIndexCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly name: string,
  ) {
    super();
  }
}
