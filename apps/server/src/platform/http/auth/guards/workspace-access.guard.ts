import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { can } from '@searchnest/authorization';
import type { AuthRequest } from '@/platform/http/auth/auth-request.js';
import { PermissionDeniedError, WorkspaceNotFoundError } from '@/platform/http/auth/auth.errors.js';
import {
  WORKSPACE_ACCESS_RESOLVER,
  type WorkspaceAccessResolver,
} from '@/platform/http/auth/ports.js';
import {
  WORKSPACE_ACCESS,
  type WorkspaceAccessRequirement,
} from '@/platform/http/auth/require-permission.decorator.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

@Injectable()
export class WorkspaceAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(WORKSPACE_ACCESS_RESOLVER) private readonly resolver: WorkspaceAccessResolver,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requirement = this.reflector.getAllAndOverride<WorkspaceAccessRequirement | undefined>(
      WORKSPACE_ACCESS,
      [context.getHandler(), context.getClass()],
    );
    if (!requirement) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const workspaceId = request.params.workspaceId;
    const workspace =
      request.member && typeof workspaceId === 'string' && UUID.test(workspaceId)
        ? await this.resolver.resolve(request.member.memberId, workspaceId)
        : undefined;
    if (!workspace) throw new WorkspaceNotFoundError();

    if (!requirement.permissions.every((permission) => can(workspace.permissions, permission))) {
      throw new PermissionDeniedError();
    }

    request.workspace = workspace;
    return true;
  }
}
