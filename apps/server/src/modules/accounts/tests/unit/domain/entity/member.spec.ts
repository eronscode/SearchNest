import { describe, expect, it } from 'vitest';
import { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';

describe('Member', () => {
  it('registers unverified and keeps the first verification time', () => {
    const member = Member.register({ email: EmailAddress.from('A@B.com'), passwordHash: 'x' });
    expect(member.isEmailVerified).toBe(false);

    const first = new Date('2026-01-01T00:00:00Z');
    member.verifyEmail(first);
    member.verifyEmail(new Date('2026-02-01T00:00:00Z'));
    expect(member.emailVerifiedAt).toEqual(first);
    expect(member.email.value).toBe('a@b.com');
  });
});
