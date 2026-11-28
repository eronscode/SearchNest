import { Command } from '@nestjs/cqrs';

export class CreateWorkspaceCommand extends Command<{ id: string }> {
  constructor(
    readonly memberId: string,
    readonly name: string,
  ) {
    super();
  }
}
