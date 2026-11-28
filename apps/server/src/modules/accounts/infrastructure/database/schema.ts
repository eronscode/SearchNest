import type { ModuleDatabase } from '@/platform/database/module-database.js';
import { MemberTokenEntity } from './entity/member-token.entity.js';
import { MemberEntity } from './entity/member.entity.js';
import { RolePermissionEntity } from './entity/role-permission.entity.js';
import { RoleEntity } from './entity/role.entity.js';
import { SessionEntity } from './entity/session.entity.js';
import { WorkspaceMemberEntity } from './entity/workspace-member.entity.js';
import { WorkspaceEntity } from './entity/workspace.entity.js';

export const accountsDatabase: ModuleDatabase = {
  schema: 'accounts',
  entities: [
    MemberEntity,
    WorkspaceEntity,
    RoleEntity,
    RolePermissionEntity,
    WorkspaceMemberEntity,
    SessionEntity,
    MemberTokenEntity,
  ],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
