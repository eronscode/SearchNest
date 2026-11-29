import { describe, expect, it } from 'vitest';
import { MemberTokenPolicy } from '@/modules/accounts/domain/policy/member-token.policy.js';

describe('MemberTokenPolicy', () => {
  const now = new Date('2026-01-01T00:00:00Z');

  it('lets an email verification link live for 24 hours', () => {
    expect(MemberTokenPolicy.expiresAt('email_verification', now)).toEqual(
      new Date('2026-01-02T00:00:00Z'),
    );
  });

  it('lets a token be used once, before it expires', () => {
    const expiresAt = MemberTokenPolicy.expiresAt('email_verification', now);
    expect(MemberTokenPolicy.isUsable({ expiresAt, usedAt: null }, now)).toBe(true);
    expect(MemberTokenPolicy.isUsable({ expiresAt, usedAt: now }, now)).toBe(false);
    expect(MemberTokenPolicy.isUsable({ expiresAt, usedAt: null }, expiresAt)).toBe(false);
  });
});
