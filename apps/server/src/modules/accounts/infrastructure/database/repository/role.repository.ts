import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { RoleRepository } from '@/modules/accounts/domain/repository/role.repository.interface.js';
import { RoleEntity } from '@/modules/accounts/infrastructure/database/entity/role.entity.js';

@Injectable()
export class RoleRepositoryImpl implements RoleRepository {
  constructor(private readonly transactions: Transactions) {}

  async builtInRoleId(roleKey: string): Promise<string> {
    const role = await this.transactions
      .manager()
      .findOneByOrFail(RoleEntity, { workspaceId: IsNull(), key: roleKey });
    return role.id;
  }
}
