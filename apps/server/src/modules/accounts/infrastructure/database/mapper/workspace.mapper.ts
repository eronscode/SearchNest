import { Workspace } from '@/modules/accounts/domain/entity/workspace.entity.js';
import type { WorkspaceEntity } from '@/modules/accounts/infrastructure/database/entity/workspace.entity.js';

export const WorkspaceMapper = {
  toDomain(row: WorkspaceEntity): Workspace {
    return Workspace.restore({
      id: row.id,
      name: row.name,
      createdByMemberId: row.createdByMemberId,
    });
  },

  toPersistence(workspace: Workspace): Partial<WorkspaceEntity> {
    return {
      id: workspace.id,
      name: workspace.name,
      createdByMemberId: workspace.createdByMemberId,
    };
  },
};
