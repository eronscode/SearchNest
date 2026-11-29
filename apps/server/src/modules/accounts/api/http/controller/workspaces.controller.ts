import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Permission } from '@searchnest/authorization';
import {
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  type WorkspaceResponse,
} from '@searchnest/contracts';
import type { AuthenticatedMember, WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import { WorkspaceNotFoundError } from '@/platform/http/auth/auth.errors.js';
import { CurrentMember } from '@/platform/http/auth/current-member.decorator.js';
import { CurrentWorkspace } from '@/platform/http/auth/current-workspace.decorator.js';
import {
  RequirePermission,
  RequireWorkspaceMember,
} from '@/platform/http/auth/require-permission.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { CreateWorkspaceCommand } from '@/modules/accounts/application/command/create-workspace/create-workspace.command.js';
import { UpdateWorkspaceCommand } from '@/modules/accounts/application/command/update-workspace/update-workspace.command.js';
import { GetWorkspaceAccessQuery } from '@/modules/accounts/application/query/get-workspace-access/get-workspace-access.query.js';

const toResponse = (workspace: WorkspaceContext): WorkspaceResponse => ({
  id: workspace.workspaceId,
  name: workspace.workspaceName,
  joinedAt: workspace.joinedAt.toISOString(),
  role: workspace.role,
  permissions: workspace.permissions,
});

@Controller('workspaces')
export class WorkspacesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async create(
    @CurrentMember() member: AuthenticatedMember,
    @Body(new ZodValidationPipe(CreateWorkspaceRequest)) body: CreateWorkspaceRequest,
  ): Promise<WorkspaceResponse> {
    const { id } = await this.commandBus.execute(
      new CreateWorkspaceCommand(member.memberId, body.name),
    );
    const [workspace] = await this.queryBus.execute(
      new GetWorkspaceAccessQuery(member.memberId, id),
    );
    if (!workspace) throw new WorkspaceNotFoundError();
    return toResponse(workspace);
  }

  @Get(':workspaceId')
  @RequireWorkspaceMember()
  get(@CurrentWorkspace() workspace: WorkspaceContext): WorkspaceResponse {
    return toResponse(workspace);
  }

  @Patch(':workspaceId')
  @RequirePermission(Permission.WorkspaceUpdate)
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Body(new ZodValidationPipe(UpdateWorkspaceRequest)) body: UpdateWorkspaceRequest,
  ): Promise<void> {
    await this.commandBus.execute(new UpdateWorkspaceCommand(workspace.workspaceId, body.name));
  }
}
