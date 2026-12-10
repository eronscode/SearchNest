import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource, In } from 'typeorm';
import { MemberEntity } from '@/modules/accounts/infrastructure/database/entity/member.entity.js';
import { GetMemberNamesQuery } from './get-member-names.query.js';
import type { MemberNameResult } from './get-member-names.result.js';

@QueryHandler(GetMemberNamesQuery)
export class GetMemberNamesHandler implements IQueryHandler<GetMemberNamesQuery> {
  constructor(private readonly dataSource: DataSource) {}

  async execute({ memberIds }: GetMemberNamesQuery): Promise<MemberNameResult[]> {
    if (memberIds.length === 0) return [];
    const members = await this.dataSource.manager.find(MemberEntity, {
      select: { id: true, email: true, firstName: true, lastName: true },
      where: { id: In([...memberIds]) },
    });
    return members.map((member) => ({
      id: member.id,
      name: [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email,
    }));
  }
}
