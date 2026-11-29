import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { MemberToken } from '@/modules/accounts/domain/entity/member-token.entity.js';
import type { MemberTokenPurpose } from '@/modules/accounts/domain/policy/member-token.policy.js';
import type { MemberTokenRepository } from '@/modules/accounts/domain/repository/member-token.repository.interface.js';
import { MemberTokenEntity } from '@/modules/accounts/infrastructure/database/entity/member-token.entity.js';
import { MemberTokenMapper } from '@/modules/accounts/infrastructure/database/mapper/member-token.mapper.js';

@Injectable()
export class MemberTokenRepositoryImpl implements MemberTokenRepository {
  constructor(private readonly transactions: Transactions) {}

  private get rows() {
    return this.transactions.manager().getRepository(MemberTokenEntity);
  }

  async findByHash(
    purpose: MemberTokenPurpose,
    tokenHash: string,
    options: { lock?: boolean } = {},
  ): Promise<MemberToken | undefined> {
    const row = await this.rows.findOne({
      where: { purpose, tokenHash },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? MemberTokenMapper.toDomain(row) : undefined;
  }

  async insert(token: MemberToken): Promise<void> {
    await this.rows.insert(MemberTokenMapper.toPersistence(token));
  }

  async save(token: MemberToken): Promise<void> {
    await this.rows.update({ id: token.id }, MemberTokenMapper.toPersistence(token));
  }

  async invalidateUnused(memberId: string, purpose: MemberTokenPurpose, now: Date): Promise<void> {
    await this.rows.update({ memberId, purpose, usedAt: IsNull() }, { usedAt: now });
  }
}
