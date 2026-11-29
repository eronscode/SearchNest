import { newId } from '@/shared/ids.js';
import { SessionPolicy } from '@/modules/accounts/domain/policy/session.policy.js';

export type SessionProps = {
  id: string;
  memberId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  lastUsedAt: Date;
  userAgent: string | null;
  ip: string | null;
};

export class Session {
  private constructor(private readonly props: SessionProps) {}

  static start(input: {
    memberId: string;
    tokenHash: string;
    userAgent: string | null;
    ip: string | null;
    now: Date;
  }): Session {
    return new Session({
      id: newId(),
      memberId: input.memberId,
      tokenHash: input.tokenHash,
      expiresAt: SessionPolicy.expiresAt(input.now),
      revokedAt: null,
      lastUsedAt: input.now,
      userAgent: input.userAgent,
      ip: input.ip,
    });
  }

  static restore(props: SessionProps): Session {
    return new Session({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get memberId(): string {
    return this.props.memberId;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get revokedAt(): Date | null {
    return this.props.revokedAt;
  }

  get lastUsedAt(): Date {
    return this.props.lastUsedAt;
  }

  get userAgent(): string | null {
    return this.props.userAgent;
  }

  get ip(): string | null {
    return this.props.ip;
  }

  isActive(now: Date): boolean {
    return SessionPolicy.isActive(this.props, now);
  }

  rotate(tokenHash: string, now: Date): void {
    this.props.tokenHash = tokenHash;
    this.props.lastUsedAt = now;
    this.props.expiresAt = SessionPolicy.expiresAt(now);
  }

  revoke(now: Date): void {
    this.props.revokedAt ??= now;
  }
}
