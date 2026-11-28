export class SessionPolicy {
  static readonly ACCESS_TOKEN_LIFETIME_SECONDS = 15 * 60;
  static readonly LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

  static expiresAt(now: Date): Date {
    return new Date(now.getTime() + SessionPolicy.LIFETIME_MS);
  }

  static isActive(session: { expiresAt: Date; revokedAt: Date | null }, now: Date): boolean {
    return session.revokedAt === null && session.expiresAt > now;
  }
}
