import type { WorkspaceMember } from '../entity/workspace-member.entity.js';
import type { Workspace } from '../entity/workspace.entity.js';

export interface WorkspaceRepository {
  findById(id: string, options?: { lock?: boolean }): Promise<Workspace | undefined>;
  countCreatedBy(memberId: string): Promise<number>;
  insert(workspace: Workspace): Promise<void>;
  save(workspace: Workspace): Promise<void>;
  addMember(membership: WorkspaceMember): Promise<void>;
}
