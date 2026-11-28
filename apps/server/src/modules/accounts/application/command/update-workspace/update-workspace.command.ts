import { Command } from '@nestjs/cqrs';

export class UpdateWorkspaceCommand extends Command<void> {
  constructor(
    readonly workspaceId: string,
    readonly name: string,
  ) {
    super();
  }
}
