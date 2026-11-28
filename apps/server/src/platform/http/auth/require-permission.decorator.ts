import { SetMetadata } from '@nestjs/common';
import type { Permission } from '@searchnest/authorization';

export const WORKSPACE_ACCESS = 'auth:workspaceAccess';

export type WorkspaceAccessRequirement = { permissions: Permission[] };

export const RequireWorkspaceMember = () =>
  SetMetadata(WORKSPACE_ACCESS, { permissions: [] } satisfies WorkspaceAccessRequirement);

export const RequirePermission = (...permissions: Permission[]) =>
  SetMetadata(WORKSPACE_ACCESS, { permissions } satisfies WorkspaceAccessRequirement);
