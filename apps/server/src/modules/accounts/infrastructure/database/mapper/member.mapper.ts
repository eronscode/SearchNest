import { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';
import type { MemberEntity } from '@/modules/accounts/infrastructure/database/entity/member.entity.js';

export const MemberMapper = {
  toDomain(row: MemberEntity): Member {
    return Member.restore({
      id: row.id,
      email: EmailAddress.from(row.email),
      passwordHash: row.passwordHash,
      firstName: row.firstName,
      lastName: row.lastName,
      emailVerifiedAt: row.emailVerifiedAt,
    });
  },

  toPersistence(member: Member): Partial<MemberEntity> {
    return {
      id: member.id,
      email: member.email.value,
      passwordHash: member.passwordHash,
      firstName: member.firstName,
      lastName: member.lastName,
      emailVerifiedAt: member.emailVerifiedAt,
    };
  },
};
