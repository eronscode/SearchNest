import { Command } from '@nestjs/cqrs';

export class DeleteIndexCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
  ) {
    super();
  }
}
