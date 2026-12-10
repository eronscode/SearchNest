import { Command } from '@nestjs/cqrs';

export class StartOverCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
  ) {
    super();
  }
}
