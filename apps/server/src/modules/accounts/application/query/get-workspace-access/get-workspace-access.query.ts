import { Query } from '@nestjs/cqrs';
import type { WorkspaceContext } from '@/platform/http/auth/auth-request.js';

export class GetWorkspaceAccessQuery extends Query<WorkspaceContext[]> {
  constructor(
    readonly memberId: string,
    readonly workspaceId?: string,
  ) {
    super();
  }
}
