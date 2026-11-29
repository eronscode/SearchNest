import { describe, expect, it } from 'vitest';
import { Session } from '@/modules/accounts/domain/entity/session.entity.js';

const start = (now: Date) =>
  Session.start({ memberId: 'm1', tokenHash: 'h1', userAgent: null, ip: null, now });

describe('Session', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const later = new Date('2026-01-10T00:00:00Z');

  it('starts active for 30 days', () => {
    const session = start(now);
    expect(session.isActive(now)).toBe(true);
    expect(session.expiresAt).toEqual(new Date('2026-01-31T00:00:00Z'));
  });

  it('rotates its secret and extends its life', () => {
    const session = start(now);
    session.rotate('h2', later);
    expect(session.tokenHash).toBe('h2');
    expect(session.lastUsedAt).toEqual(later);
    expect(session.expiresAt).toEqual(new Date('2026-02-09T00:00:00Z'));
  });

  it('stays revoked once revoked', () => {
    const session = start(now);
    session.revoke(now);
    session.revoke(later);
    expect(session.revokedAt).toEqual(now);
    expect(session.isActive(now)).toBe(false);
  });
});
