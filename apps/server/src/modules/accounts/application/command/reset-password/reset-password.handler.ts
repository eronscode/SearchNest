import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { InvalidTokenError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberTokenRepository } from '@/modules/accounts/domain/repository/member-token.repository.interface.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import type { SessionRepository } from '@/modules/accounts/domain/repository/session.repository.interface.js';
import { AccountEmails } from '@/modules/accounts/infrastructure/email/account-emails.js';
import { PasswordHasher } from '@/modules/accounts/infrastructure/security/password-hasher.js';
import { TokenSecrets } from '@/modules/accounts/infrastructure/security/token-secrets.js';
import { ResetPasswordCommand } from './reset-password.command.js';
import {
  MEMBER_REPOSITORY,
  MEMBER_TOKEN_REPOSITORY,
  SESSION_REPOSITORY,
} from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(ResetPasswordCommand)
export class ResetPasswordHandler implements ICommandHandler<ResetPasswordCommand> {
  private readonly logger = new Logger(ResetPasswordHandler.name);

  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_TOKEN_REPOSITORY) private readonly tokens: MemberTokenRepository,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    private readonly passwords: PasswordHasher,
    private readonly secrets: TokenSecrets,
    private readonly emails: AccountEmails,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<void> {
    const now = new Date();
    const passwordHash = await this.passwords.hash(command.password);

    const email = await this.transactions.run(async () => {
      const token = await this.tokens.findByHash(
        'password_reset',
        this.secrets.hash(command.token),
        { lock: true },
      );
      if (!token) throw new InvalidTokenError();
      token.use(now);

      const member = await this.members.findById(token.memberId, { lock: true });
      if (!member) throw new InvalidTokenError();
      member.changePassword(passwordHash);
      member.verifyEmail(now);

      await this.tokens.save(token);
      await this.members.save(member);
      await this.sessions.revokeAllForMember(member.id, now);
      return member.email.value;
    });

    try {
      await this.emails.sendPasswordChanged(email);
    } catch (error) {
      this.logger.error(`Queueing an email failed: ${String(error)}`);
    }
  }
}
