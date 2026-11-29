import { Session } from '@/modules/accounts/domain/entity/session.entity.js';
import type { SessionEntity } from '@/modules/accounts/infrastructure/database/entity/session.entity.js';

export const SessionMapper = {
  toDomain(row: SessionEntity): Session {
    return Session.restore({
      id: row.id,
      memberId: row.memberId,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      revokedAt: row.revokedAt,
      lastUsedAt: row.lastUsedAt,
      userAgent: row.userAgent,
      ip: row.ip,
    });
  },

  toPersistence(session: Session): Partial<SessionEntity> {
    return {
      id: session.id,
      memberId: session.memberId,
      tokenHash: session.tokenHash,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
      lastUsedAt: session.lastUsedAt,
      userAgent: session.userAgent,
      ip: session.ip,
    };
  },
};
