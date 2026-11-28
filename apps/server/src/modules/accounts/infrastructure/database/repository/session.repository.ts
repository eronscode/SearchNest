import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { Session } from '../../../domain/entity/session.entity.js';
import type { SessionRepository } from '../../../domain/repository/session.repository.interface.js';
import { SessionEntity } from '../entity/session.entity.js';
import { SessionMapper } from '../mapper/session.mapper.js';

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
}
