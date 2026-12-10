import type { QueryBus } from '@nestjs/cqrs';
import { GetMemberNamesQuery } from '@/modules/accounts/index.js';
import type { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';

export async function creatorNames(
  queryBus: QueryBus,
  rows: readonly ImportEntity[],
): Promise<ReadonlyMap<string, string>> {
  const ids = [...new Set(rows.flatMap((row) => row.createdByMemberId ?? []))];
  if (ids.length === 0) return new Map();
  const members = await queryBus.execute(new GetMemberNamesQuery(ids));
  return new Map(members.map((member) => [member.id, member.name]));
}
