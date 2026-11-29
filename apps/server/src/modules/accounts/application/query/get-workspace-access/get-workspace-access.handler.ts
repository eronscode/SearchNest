import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { Permission } from '@searchnest/authorization';
import { DataSource } from 'typeorm';
import type { WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import { RolePermissionEntity } from '@/modules/accounts/infrastructure/database/entity/role-permission.entity.js';
import { WorkspaceMemberEntity } from '@/modules/accounts/infrastructure/database/entity/workspace-member.entity.js';
import { GetWorkspaceAccessQuery } from './get-workspace-access.query.js';

type AccessRow = {
  workspace_id: string;
  workspace_name: string;
  joined_at: Date;
  role: string;
  permissions: (Permission | null)[];
};

@QueryHandler(GetWorkspaceAccessQuery)
export class GetWorkspaceAccessHandler implements IQueryHandler<GetWorkspaceAccessQuery> {
  constructor(private readonly dataSource: DataSource) {}

  async execute({ memberId, workspaceId }: GetWorkspaceAccessQuery): Promise<WorkspaceContext[]> {
    const query = this.dataSource
      .createQueryBuilder(WorkspaceMemberEntity, 'membership')
      .innerJoin('membership.workspace', 'workspace')
      .innerJoin('membership.role', 'role')
      .leftJoin(RolePermissionEntity, 'granted', 'granted.role_id = role.id')
      .select('workspace.id', 'workspace_id')
      .addSelect('workspace.name', 'workspace_name')
      .addSelect('membership.created_at', 'joined_at')
      .addSelect('role.key', 'role')
      .addSelect('array_agg(granted.permission ORDER BY granted.permission)', 'permissions')
      .where('membership.member_id = :memberId', { memberId })
      .groupBy('workspace.id')
      .addGroupBy('role.key')
      .addGroupBy('membership.created_at')
      .orderBy('membership.created_at', 'ASC');
    if (workspaceId) query.andWhere('membership.workspace_id = :workspaceId', { workspaceId });

    const rows = await query.getRawMany<AccessRow>();
    return rows.map((row) => ({
      workspaceId: row.workspace_id,
      workspaceName: row.workspace_name,
      joinedAt: row.joined_at,
      role: row.role,
      permissions: row.permissions.filter((permission) => permission !== null),
    }));
  }
}
