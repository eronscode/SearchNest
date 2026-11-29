import { newId } from '@/shared/ids.js';
import type { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';

export type MemberProps = {
  id: string;
  email: EmailAddress;
  passwordHash: string;
  firstName: string | null;
  lastName: string | null;
  emailVerifiedAt: Date | null;
};

export class Member {
  private constructor(private readonly props: MemberProps) {}

  static register(input: { email: EmailAddress; passwordHash: string }): Member {
    return new Member({
      id: newId(),
      ...input,
      firstName: null,
      lastName: null,
      emailVerifiedAt: null,
    });
  }

  static restore(props: MemberProps): Member {
    return new Member({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get email(): EmailAddress {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get firstName(): string | null {
    return this.props.firstName;
  }

  get lastName(): string | null {
    return this.props.lastName;
  }

  get emailVerifiedAt(): Date | null {
    return this.props.emailVerifiedAt;
  }

  get isEmailVerified(): boolean {
    return this.props.emailVerifiedAt !== null;
  }

  verifyEmail(now: Date): void {
    this.props.emailVerifiedAt ??= now;
  }

  changePassword(passwordHash: string): void {
    this.props.passwordHash = passwordHash;
  }

  changeName(firstName: string, lastName: string): void {
    this.props.firstName = firstName;
    this.props.lastName = lastName;
  }
}
