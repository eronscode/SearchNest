import { Injectable } from '@nestjs/common';
import type { AuthenticatedMember } from '@/platform/http/auth/auth-request.js';
import type { AccessTokenVerifier } from '@/platform/http/auth/ports.js';
import { AccessTokens } from '@/modules/accounts/infrastructure/security/access-tokens.js';

@Injectable()
export class AccountsAccessTokenVerifier implements AccessTokenVerifier {
  constructor(private readonly accessTokens: AccessTokens) {}

  verify(accessToken: string): Promise<AuthenticatedMember | undefined> {
    return this.accessTokens.verify(accessToken);
  }
}
