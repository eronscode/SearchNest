import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import { EmailAlreadyRegisteredError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';
import { AccountEmails } from '@/modules/accounts/infrastructure/email/account-emails.js';
import { PasswordHasher } from '@/modules/accounts/infrastructure/security/password-hasher.js';
import { MemberTokenIssuer } from '@/modules/accounts/infrastructure/security/member-token-issuer.js';
import { SignUpCommand } from './sign-up.command.js';
import { MEMBER_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(SignUpCommand)
export class SignUpHandler implements ICommandHandler<SignUpCommand> {
  private readonly logger = new Logger(SignUpHandler.name);

  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    private readonly passwords: PasswordHasher,
    private readonly memberTokens: MemberTokenIssuer,
    private readonly emails: AccountEmails,
  ) {}

  async execute({ email: rawEmail, password }: SignUpCommand): Promise<void> {
    const email = EmailAddress.from(rawEmail);
    const passwordHash = await this.passwords.hash(password);
    const existing = await this.members.findByEmail(email);
    if (existing) return this.notifyExistingMember(existing);

    try {
      const member = Member.register({ email, passwordHash });
      const token = await this.transactions.run(async () => {
        await this.members.insert(member);
        return this.memberTokens.issue(member.id, 'email_verification');
      });
      await this.send(() => this.emails.sendVerification(email.value, token));
    } catch (error) {
      if (!(error instanceof EmailAlreadyRegisteredError)) throw error;
    }
  }

  private async notifyExistingMember(member: Member): Promise<void> {
    if (member.isEmailVerified) {
      return this.send(() => this.emails.sendAccountExists(member.email.value));
    }
    const token = await this.transactions.run(() =>
      this.memberTokens.issue(member.id, 'email_verification'),
    );
    await this.send(() => this.emails.sendVerification(member.email.value, token));
  }

  private async send(email: () => Promise<void>): Promise<void> {
    try {
      await email();
    } catch (error) {
      this.logger.error(`Queueing an email failed: ${String(error)}`);
    }
  }
}
