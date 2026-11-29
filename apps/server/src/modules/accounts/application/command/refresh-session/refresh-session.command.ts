import { Command } from '@nestjs/cqrs';
import type { IssuedTokens } from '@/modules/accounts/infrastructure/security/session-token-issuer.js';

export class RefreshSessionCommand extends Command<IssuedTokens> {
  constructor(readonly refreshToken: string | undefined) {
    super();
  }
}
