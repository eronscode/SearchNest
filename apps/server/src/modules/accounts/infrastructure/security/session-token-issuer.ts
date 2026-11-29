import { Injectable } from '@nestjs/common';
import { SessionPolicy } from '@/modules/accounts/domain/policy/session.policy.js';
import { RefreshToken } from '@/modules/accounts/domain/value-object/refresh-token.value-object.js';
import { AccessTokens } from './access-tokens.js';

export type IssuedTokens = {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
};

@Injectable()
export class SessionTokenIssuer {
  constructor(private readonly accessTokens: AccessTokens) {}

  async issue(
    session: { id: string; memberId: string; expiresAt: Date },
    secret: string,
  ): Promise<IssuedTokens> {
    return {
      accessToken: await this.accessTokens.sign({
        memberId: session.memberId,
        sessionId: session.id,
      }),
      expiresIn: SessionPolicy.ACCESS_TOKEN_LIFETIME_SECONDS,
      refreshToken: RefreshToken.of(session.id, secret).toString(),
      refreshTokenExpiresAt: session.expiresAt,
    };
  }
}
