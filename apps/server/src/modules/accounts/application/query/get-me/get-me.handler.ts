import { type IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import type { MeResponse } from '@searchnest/contracts';
import { DataSource } from 'typeorm';
import { InvalidSessionError } from '@/modules/accounts/domain/error/accounts.errors.js';
import { MemberEntity } from '@/modules/accounts/infrastructure/database/entity/member.entity.js';
import { GetWorkspaceAccessQuery } from '@/modules/accounts/application/query/get-workspace-access/get-workspace-access.query.js';
import { GetMeQuery } from './get-me.query.js';

@QueryHandler(GetMeQuery)
export class GetMeHandler implements IQueryHandler<GetMeQuery> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({ memberId }: GetMeQuery): Promise<MeResponse> {
    const member = await this.dataSource.manager.findOneBy(MemberEntity, { id: memberId });
    if (!member) throw new InvalidSessionError();

    const workspaces = await this.queryBus.execute(new GetWorkspaceAccessQuery(memberId));
    return {
      id: member.id,
      email: member.email,
      firstName: member.firstName,
      lastName: member.lastName,
      workspaces: workspaces.map(({ workspaceId, workspaceName, joinedAt, role, permissions }) => ({
        id: workspaceId,
        name: workspaceName,
        joinedAt: joinedAt.toISOString(),
        role,
        permissions,
      })),
    };
  }
}
