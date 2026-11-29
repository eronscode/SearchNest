import { Injectable } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';
import type { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import { EmailAlreadyRegisteredError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import type { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';
import { MemberEntity } from '@/modules/accounts/infrastructure/database/entity/member.entity.js';
import { MemberMapper } from '@/modules/accounts/infrastructure/database/mapper/member.mapper.js';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class MemberRepositoryImpl implements MemberRepository {
  constructor(private readonly transactions: Transactions) {}

  private get rows() {
    return this.transactions.manager().getRepository(MemberEntity);
  }

  async findById(id: string, options: { lock?: boolean } = {}): Promise<Member | undefined> {
    const row = await this.rows.findOne({
      where: { id },
      ...(options.lock && { lock: { mode: 'pessimistic_write' as const } }),
    });
    return row ? MemberMapper.toDomain(row) : undefined;
  }

  async findByEmail(email: EmailAddress): Promise<Member | undefined> {
    const row = await this.rows.findOneBy({ email: email.value });
    return row ? MemberMapper.toDomain(row) : undefined;
  }

  async insert(member: Member): Promise<void> {
    try {
      await this.rows.insert(MemberMapper.toPersistence(member));
    } catch (error) {
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }

  async save(member: Member): Promise<void> {
    await this.rows.update({ id: member.id }, MemberMapper.toPersistence(member));
  }
}
