import type { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import type { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';

export interface MemberRepository {
  findById(id: string, options?: { lock?: boolean }): Promise<Member | undefined>;
  findByEmail(email: EmailAddress): Promise<Member | undefined>;
  insert(member: Member): Promise<void>;
  save(member: Member): Promise<void>;
}
