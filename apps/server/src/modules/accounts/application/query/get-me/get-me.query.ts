import { Query } from '@nestjs/cqrs';
import type { MeResponse } from '@searchnest/contracts';

export class GetMeQuery extends Query<MeResponse> {
  constructor(readonly memberId: string) {
    super();
  }
}
