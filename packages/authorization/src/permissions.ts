export const Permission = {
  WorkspaceUpdate: 'workspace:update',
  WorkspaceDelete: 'workspace:delete',
  MembersRead: 'members:read',
  MembersInvite: 'members:invite',
  MembersManage: 'members:manage',
  ApiKeysRead: 'api-keys:read',
  ApiKeysManage: 'api-keys:manage',
  IndexesRead: 'indexes:read',
  IndexesManage: 'indexes:manage',
  ImportsRead: 'imports:read',
  ImportsCreate: 'imports:create',
  SearchPagesRead: 'search-pages:read',
  SearchPagesManage: 'search-pages:manage',
  InsightsRead: 'insights:read',
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

export const ALL_PERMISSIONS: readonly Permission[] = Object.values(Permission);
