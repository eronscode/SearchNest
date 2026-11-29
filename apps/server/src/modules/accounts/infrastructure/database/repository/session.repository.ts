import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { Transactions } from '@/platform/database/transactions.js';
import type { Session } from '@/modules/accounts/domain/entity/session.entity.js';
import type { SessionRepository } from '@/modules/accounts/domain/repository/session.repository.interface.js';
import { SessionEntity } from '@/modules/accounts/infrastructure/database/entity/session.entity.js';
import { SessionMapper } from '@/modules/accounts/infrastructure/database/mapper/session.mapper.js';

@Injectable()
export class SessionRepositoryImpl implements SessionRepository {
  constructor(private readonly transactions: Transactions) {}

  private get rows() {
    return this.transactions.manager().getRepository(SessionEntity);
  }

  async findById(id: string, options: { lock?: boolean } = {}): Promise<Session | undefined> {
    const row = await this.rows.findOne({
      where: { id },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? SessionMapper.toDomain(row) : undefined;
  }

  async insert(session: Session): Promise<void> {
    await this.rows.insert(SessionMapper.toPersistence(session));
  }

  async save(session: Session): Promise<void> {
    await this.rows.update({ id: session.id }, SessionMapper.toPersistence(session));
  }

  async revokeAllForMember(memberId: string, now: Date): Promise<void> {
    await this.rows.update({ memberId, revokedAt: IsNull() }, { revokedAt: now });
  }
}
