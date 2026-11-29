import { Command } from '@nestjs/cqrs';
import type { IssuedTokens } from '@/modules/accounts/infrastructure/security/session-token-issuer.js';

export class LogInCommand extends Command<IssuedTokens> {
  constructor(
    readonly email: string,
    readonly password: string,
    readonly client: { ip: string; userAgent: string | null },
  ) {
    super();
  }
}
