import { Command } from '@nestjs/cqrs';

export class PrepareReplacementCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly jobId: string,
  ) {
    super();
  }
}
