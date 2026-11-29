import { Command } from '@nestjs/cqrs';

export class CreateIndexCommand extends Command<{ id: string }> {
  constructor(
    readonly workspaceId: string,
    readonly memberId: string,
    readonly name: string,
  ) {
    super();
  }
}
