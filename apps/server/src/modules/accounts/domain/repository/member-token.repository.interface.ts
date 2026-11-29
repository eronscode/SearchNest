import type { MemberToken } from '@/modules/accounts/domain/entity/member-token.entity.js';
import type { MemberTokenPurpose } from '@/modules/accounts/domain/policy/member-token.policy.js';

export interface MemberTokenRepository {
  findByHash(
    purpose: MemberTokenPurpose,
    tokenHash: string,
    options?: { lock?: boolean },
  ): Promise<MemberToken | undefined>;
  insert(token: MemberToken): Promise<void>;
  save(token: MemberToken): Promise<void>;
  invalidateUnused(memberId: string, purpose: MemberTokenPurpose, now: Date): Promise<void>;
}
