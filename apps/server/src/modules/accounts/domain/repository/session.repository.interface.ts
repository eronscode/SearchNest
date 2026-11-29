import type { Session } from '@/modules/accounts/domain/entity/session.entity.js';

export interface SessionRepository {
  findById(id: string, options?: { lock?: boolean }): Promise<Session | undefined>;
  insert(session: Session): Promise<void>;
  save(session: Session): Promise<void>;
  revokeAllForMember(memberId: string, now: Date): Promise<void>;
}
