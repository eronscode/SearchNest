import type { WorkspaceResponse } from '@searchnest/contracts';
import type { WorkspaceContext } from '@/platform/http/auth/auth-request.js';

export const WorkspaceResponseMapper = {
  toResponse(workspace: WorkspaceContext): WorkspaceResponse {
    return {
      id: workspace.workspaceId,
      name: workspace.workspaceName,
      joinedAt: workspace.joinedAt.toISOString(),
      role: workspace.role,
      permissions: workspace.permissions,
    };
  },
};
