import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import type { WorkspaceRepository } from '@/modules/accounts/domain/repository/workspace.repository.interface.js';
import { UpdateWorkspaceCommand } from './update-workspace.command.js';
import { WORKSPACE_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(UpdateWorkspaceCommand)
export class UpdateWorkspaceHandler implements ICommandHandler<UpdateWorkspaceCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaces: WorkspaceRepository,
  ) {}

  execute(command: UpdateWorkspaceCommand): Promise<void> {
    return this.transactions.run(async () => {
      const workspace = await this.workspaces.findById(command.workspaceId, { lock: true });
      if (!workspace) return;
      workspace.rename(command.name);
      await this.workspaces.save(workspace);
    });
  }
}
