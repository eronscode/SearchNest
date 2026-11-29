import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { BuiltInRole } from '@searchnest/authorization';
import { Transactions } from '@/platform/database/transactions.js';
import { WorkspaceMember } from '@/modules/accounts/domain/entity/workspace-member.entity.js';
import { Workspace } from '@/modules/accounts/domain/entity/workspace.entity.js';
import {
  InvalidSessionError,
  WorkspaceLimitReachedError,
} from '@/modules/accounts/domain/error/accounts.errors.js';
import { WorkspacePolicy } from '@/modules/accounts/domain/policy/workspace.policy.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import type { RoleRepository } from '@/modules/accounts/domain/repository/role.repository.interface.js';
import type { WorkspaceRepository } from '@/modules/accounts/domain/repository/workspace.repository.interface.js';
import { CreateWorkspaceCommand } from './create-workspace.command.js';
import {
  MEMBER_REPOSITORY,
  ROLE_REPOSITORY,
  WORKSPACE_REPOSITORY,
} from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(CreateWorkspaceCommand)
export class CreateWorkspaceHandler implements ICommandHandler<CreateWorkspaceCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaces: WorkspaceRepository,
    @Inject(ROLE_REPOSITORY) private readonly roles: RoleRepository,
  ) {}

  execute(command: CreateWorkspaceCommand): Promise<{ id: string }> {
    return this.transactions.run(async () => {
      const member = await this.members.findById(command.memberId, { lock: true });
      if (!member) throw new InvalidSessionError();
      if (!WorkspacePolicy.canCreate(await this.workspaces.countCreatedBy(member.id))) {
        throw new WorkspaceLimitReachedError();
      }

      const workspace = Workspace.create({ name: command.name, createdByMemberId: member.id });
      await this.workspaces.insert(workspace);
      await this.workspaces.addMember(
        WorkspaceMember.join({
          workspaceId: workspace.id,
          memberId: member.id,
          roleId: await this.roles.builtInRoleId(BuiltInRole.Owner),
        }),
      );
      return { id: workspace.id };
    });
  }
}
