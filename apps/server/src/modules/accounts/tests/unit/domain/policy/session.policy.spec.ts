import { describe, expect, it } from 'vitest';
import { SessionPolicy } from '@/modules/accounts/domain/policy/session.policy.js';

describe('SessionPolicy', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const later = new Date('2026-02-01T00:00:00Z');

  it('lets a session last 30 days', () => {
    expect(SessionPolicy.expiresAt(now)).toEqual(new Date('2026-01-31T00:00:00Z'));
  });

  it('keeps a session active until it expires or is revoked', () => {
    expect(SessionPolicy.isActive({ expiresAt: later, revokedAt: null }, now)).toBe(true);
    expect(SessionPolicy.isActive({ expiresAt: now, revokedAt: null }, now)).toBe(false);
    expect(SessionPolicy.isActive({ expiresAt: later, revokedAt: now }, now)).toBe(false);
  });
});
