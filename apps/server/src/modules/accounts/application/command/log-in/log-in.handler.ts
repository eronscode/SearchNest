import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import type { Member } from '@/modules/accounts/domain/entity/member.entity.js';
import { Session } from '@/modules/accounts/domain/entity/session.entity.js';
import {
  EmailNotVerifiedError,
  InvalidCredentialsError,
} from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import type { SessionRepository } from '@/modules/accounts/domain/repository/session.repository.interface.js';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';
import { AccountEmails } from '@/modules/accounts/infrastructure/email/account-emails.js';
import { PasswordHasher } from '@/modules/accounts/infrastructure/security/password-hasher.js';
import {
  type IssuedTokens,
  SessionTokenIssuer,
} from '@/modules/accounts/infrastructure/security/session-token-issuer.js';
import { TokenSecrets } from '@/modules/accounts/infrastructure/security/token-secrets.js';
import { MemberTokenIssuer } from '@/modules/accounts/infrastructure/security/member-token-issuer.js';
import { LogInCommand } from './log-in.command.js';
import { MEMBER_REPOSITORY, SESSION_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(LogInCommand)
export class LogInHandler implements ICommandHandler<LogInCommand> {
  private readonly logger = new Logger(LogInHandler.name);

  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    private readonly passwords: PasswordHasher,
    private readonly secrets: TokenSecrets,
    private readonly sessionTokens: SessionTokenIssuer,
    private readonly memberTokens: MemberTokenIssuer,
    private readonly emails: AccountEmails,
  ) {}

  async execute(command: LogInCommand): Promise<IssuedTokens> {
    const member = await this.members.findByEmail(EmailAddress.from(command.email));
    const passwordMatches = member
      ? await this.passwords.verify(member.passwordHash, command.password)
      : await this.passwords.verifyAgainstNothing(command.password);
    if (!member || !passwordMatches) throw new InvalidCredentialsError();
    if (!member.isEmailVerified) {
      await this.sendNewVerificationLink(member);
      throw new EmailNotVerifiedError();
    }

    const secret = this.secrets.generate();
    const session = Session.start({
      memberId: member.id,
      tokenHash: this.secrets.hash(secret),
      userAgent: command.client.userAgent,
      ip: command.client.ip,
      now: new Date(),
    });
    await this.sessions.insert(session);
    return this.sessionTokens.issue(session, secret);
  }

  private async sendNewVerificationLink(member: Member): Promise<void> {
    const token = await this.transactions.run(() =>
      this.memberTokens.issue(member.id, 'email_verification'),
    );
    try {
      await this.emails.sendVerification(member.email.value, token);
    } catch (error) {
      this.logger.error(`Queueing an email failed: ${String(error)}`);
    }
  }
}
