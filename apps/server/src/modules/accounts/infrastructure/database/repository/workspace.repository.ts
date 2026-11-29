import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { WorkspaceMember } from '@/modules/accounts/domain/entity/workspace-member.entity.js';
import type { Workspace } from '@/modules/accounts/domain/entity/workspace.entity.js';
import type { WorkspaceRepository } from '@/modules/accounts/domain/repository/workspace.repository.interface.js';
import { WorkspaceMemberEntity } from '@/modules/accounts/infrastructure/database/entity/workspace-member.entity.js';
import { WorkspaceEntity } from '@/modules/accounts/infrastructure/database/entity/workspace.entity.js';
import { WorkspaceMapper } from '@/modules/accounts/infrastructure/database/mapper/workspace.mapper.js';

@Injectable()
export class WorkspaceRepositoryImpl implements WorkspaceRepository {
  constructor(private readonly transactions: Transactions) {}

  private get rows() {
    return this.transactions.manager().getRepository(WorkspaceEntity);
  }

  async findById(id: string, options: { lock?: boolean } = {}): Promise<Workspace | undefined> {
    const row = await this.rows.findOne({
      where: { id },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? WorkspaceMapper.toDomain(row) : undefined;
  }

  countCreatedBy(memberId: string): Promise<number> {
    return this.rows.countBy({ createdByMemberId: memberId });
  }

  async insert(workspace: Workspace): Promise<void> {
    await this.rows.insert(WorkspaceMapper.toPersistence(workspace));
  }

  async save(workspace: Workspace): Promise<void> {
    await this.rows.update({ id: workspace.id }, WorkspaceMapper.toPersistence(workspace));
  }

  async addMember(membership: WorkspaceMember): Promise<void> {
    await this.transactions.manager().insert(WorkspaceMemberEntity, {
      workspaceId: membership.workspaceId,
      memberId: membership.memberId,
      roleId: membership.roleId,
    });
  }
}
