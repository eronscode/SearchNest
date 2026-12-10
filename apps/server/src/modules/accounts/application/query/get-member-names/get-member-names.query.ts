import { Query } from '@nestjs/cqrs';
import type { MemberNameResult } from './get-member-names.result.js';

export class GetMemberNamesQuery extends Query<MemberNameResult[]> {
  constructor(readonly memberIds: readonly string[]) {
    super();
  }
}
