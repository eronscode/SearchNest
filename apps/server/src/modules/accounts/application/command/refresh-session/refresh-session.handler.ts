import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { InvalidSessionError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { SessionRepository } from '@/modules/accounts/domain/repository/session.repository.interface.js';
import { RefreshToken } from '@/modules/accounts/domain/value-object/refresh-token.value-object.js';
import {
  type IssuedTokens,
  SessionTokenIssuer,
} from '@/modules/accounts/infrastructure/security/session-token-issuer.js';
import { TokenSecrets } from '@/modules/accounts/infrastructure/security/token-secrets.js';
import { RefreshSessionCommand } from './refresh-session.command.js';
import { SESSION_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(RefreshSessionCommand)
export class RefreshSessionHandler implements ICommandHandler<RefreshSessionCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    private readonly secrets: TokenSecrets,
    private readonly sessionTokens: SessionTokenIssuer,
  ) {}

  async execute(command: RefreshSessionCommand): Promise<IssuedTokens> {
    const refreshToken = RefreshToken.parse(command.refreshToken);
    if (!refreshToken) throw new InvalidSessionError();

    const now = new Date();
    const rotated = await this.transactions.run(async () => {
      const session = await this.sessions.findById(refreshToken.sessionId, { lock: true });
      if (!session?.isActive(now)) return undefined;

      if (!this.secrets.matches(refreshToken.secret, session.tokenHash)) {
        session.revoke(now);
        await this.sessions.save(session);
        return undefined;
      }

      const secret = this.secrets.generate();
      session.rotate(this.secrets.hash(secret), now);
      await this.sessions.save(session);
      return { session, secret };
    });

    if (!rotated) throw new InvalidSessionError();
    return this.sessionTokens.issue(rotated.session, rotated.secret);
  }
}
