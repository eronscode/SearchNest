import { ALL_PERMISSIONS, Permission } from './permissions.js';

export const BuiltInRole = {
  Owner: 'owner',
  Admin: 'admin',
  Editor: 'editor',
  Viewer: 'viewer',
} as const;

export type BuiltInRole = (typeof BuiltInRole)[keyof typeof BuiltInRole];

export type RoleDefinition = { name: string; permissions: readonly Permission[] };

const VIEWER: readonly Permission[] = [
  Permission.MembersRead,
  Permission.IndexesRead,
  Permission.ImportsRead,
  Permission.SearchPagesRead,
  Permission.InsightsRead,
];

const EDITOR: readonly Permission[] = [
  ...VIEWER,
  Permission.ApiKeysRead,
  Permission.IndexesManage,
  Permission.ImportsCreate,
  Permission.SearchPagesManage,
];

export const BUILT_IN_ROLES: Readonly<Record<BuiltInRole, RoleDefinition>> = {
  owner: { name: 'Owner', permissions: ALL_PERMISSIONS },
  admin: {
    name: 'Admin',
    permissions: ALL_PERMISSIONS.filter((permission) => permission !== Permission.WorkspaceDelete),
  },
  editor: { name: 'Editor', permissions: EDITOR },
  viewer: { name: 'Viewer', permissions: VIEWER },
};
