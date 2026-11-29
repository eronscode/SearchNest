export type MemberTokenPurpose = 'email_verification' | 'password_reset';

const LIFETIME_MS: Record<MemberTokenPurpose, number> = {
  email_verification: 24 * 60 * 60 * 1000,
  password_reset: 60 * 60 * 1000,
};

export class MemberTokenPolicy {
  static expiresAt(purpose: MemberTokenPurpose, now: Date): Date {
    return new Date(now.getTime() + LIFETIME_MS[purpose]);
  }

  static isUsable(token: { expiresAt: Date; usedAt: Date | null }, now: Date): boolean {
    return token.usedAt === null && token.expiresAt > now;
  }
}
