import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import type { WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import type { WorkspaceAccessResolver } from '@/platform/http/auth/ports.js';
import { GetWorkspaceAccessQuery } from '@/modules/accounts/application/query/get-workspace-access/get-workspace-access.query.js';

@Injectable()
export class AccountsWorkspaceAccessResolver implements WorkspaceAccessResolver {
  constructor(private readonly queryBus: QueryBus) {}

  async resolve(memberId: string, workspaceId: string): Promise<WorkspaceContext | undefined> {
    const [workspace] = await this.queryBus.execute(
      new GetWorkspaceAccessQuery(memberId, workspaceId),
    );
    return workspace;
  }
}
