import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import type { SessionRepository } from '@/modules/accounts/domain/repository/session.repository.interface.js';
import { RefreshToken } from '@/modules/accounts/domain/value-object/refresh-token.value-object.js';
import { TokenSecrets } from '@/modules/accounts/infrastructure/security/token-secrets.js';
import { LogOutCommand } from './log-out.command.js';
import { SESSION_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(LogOutCommand)
export class LogOutHandler implements ICommandHandler<LogOutCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    private readonly secrets: TokenSecrets,
  ) {}

  async execute(command: LogOutCommand): Promise<void> {
    const refreshToken = RefreshToken.parse(command.refreshToken);
    if (!refreshToken) return;

    await this.transactions.run(async () => {
      const session = await this.sessions.findById(refreshToken.sessionId, { lock: true });
      if (!session || !this.secrets.matches(refreshToken.secret, session.tokenHash)) return;
      session.revoke(new Date());
      await this.sessions.save(session);
    });
  }
}
