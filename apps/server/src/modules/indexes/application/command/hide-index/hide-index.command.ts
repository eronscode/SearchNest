import { Command } from '@nestjs/cqrs';

export class HideIndexCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
