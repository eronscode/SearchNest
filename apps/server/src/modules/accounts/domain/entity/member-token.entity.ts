import { newId } from '@/shared/ids.js';
import { InvalidTokenError } from '@/modules/accounts/domain/error/accounts.errors.js';
import {
  MemberTokenPolicy,
  type MemberTokenPurpose,
} from '@/modules/accounts/domain/policy/member-token.policy.js';

export type MemberTokenProps = {
  id: string;
  memberId: string;
  purpose: MemberTokenPurpose;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
};

export class MemberToken {
  private constructor(private readonly props: MemberTokenProps) {}

  static issue(input: {
    memberId: string;
    purpose: MemberTokenPurpose;
    tokenHash: string;
    now: Date;
  }): MemberToken {
    return new MemberToken({
      id: newId(),
      memberId: input.memberId,
      purpose: input.purpose,
      tokenHash: input.tokenHash,
      expiresAt: MemberTokenPolicy.expiresAt(input.purpose, input.now),
      usedAt: null,
    });
  }

  static restore(props: MemberTokenProps): MemberToken {
    return new MemberToken({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get memberId(): string {
    return this.props.memberId;
  }

  get purpose(): MemberTokenPurpose {
    return this.props.purpose;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get usedAt(): Date | null {
    return this.props.usedAt;
  }

  use(now: Date): void {
    if (!MemberTokenPolicy.isUsable(this.props, now)) throw new InvalidTokenError();
    this.props.usedAt = now;
  }
}
