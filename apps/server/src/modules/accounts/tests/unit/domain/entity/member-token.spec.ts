import { describe, expect, it } from 'vitest';
import { MemberToken } from '@/modules/accounts/domain/entity/member-token.entity.js';
import { InvalidTokenError } from '@/modules/accounts/domain/error/accounts.errors.js';

describe('MemberToken', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const issue = () =>
    MemberToken.issue({ memberId: 'm1', purpose: 'email_verification', tokenHash: 'h', now });

  it('can be used once', () => {
    const token = issue();
    token.use(now);
    expect(token.usedAt).toEqual(now);
    expect(() => token.use(now)).toThrow(InvalidTokenError);
  });

  it('cannot be used after it expires', () => {
    expect(() => issue().use(new Date('2026-01-03T00:00:00Z'))).toThrow(InvalidTokenError);
  });
});
