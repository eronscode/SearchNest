import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { InvalidTokenError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberTokenRepository } from '@/modules/accounts/domain/repository/member-token.repository.interface.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import { TokenSecrets } from '@/modules/accounts/infrastructure/security/token-secrets.js';
import { VerifyEmailCommand } from './verify-email.command.js';
import { MEMBER_REPOSITORY, MEMBER_TOKEN_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(VerifyEmailCommand)
export class VerifyEmailHandler implements ICommandHandler<VerifyEmailCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_TOKEN_REPOSITORY) private readonly tokens: MemberTokenRepository,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    private readonly secrets: TokenSecrets,
  ) {}

  execute(command: VerifyEmailCommand): Promise<void> {
    const now = new Date();
    return this.transactions.run(async () => {
      const token = await this.tokens.findByHash(
        'email_verification',
        this.secrets.hash(command.token),
        { lock: true },
      );
      if (!token) throw new InvalidTokenError();
      token.use(now);

      const member = await this.members.findById(token.memberId, { lock: true });
      if (!member) throw new InvalidTokenError();
      member.verifyEmail(now);

      await this.tokens.save(token);
      await this.members.save(member);
    });
  }
}
