import { MemberToken } from '../../../domain/entity/member-token.entity.js';
import type { MemberTokenEntity } from '../entity/member-token.entity.js';

export const MemberTokenMapper = {
  toDomain(row: MemberTokenEntity): MemberToken {
    return MemberToken.restore({
      id: row.id,
      memberId: row.memberId,
      purpose: row.purpose,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
    });
  },

  toPersistence(token: MemberToken): Partial<MemberTokenEntity> {
    return {
      id: token.id,
      memberId: token.memberId,
      purpose: token.purpose,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
      usedAt: token.usedAt,
    };
  },
};
