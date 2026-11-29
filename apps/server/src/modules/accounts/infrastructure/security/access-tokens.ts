import { Inject, Injectable } from '@nestjs/common';
import { jwtVerify, SignJWT } from 'jose';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { SessionPolicy } from '@/modules/accounts/domain/policy/session.policy.js';

export type AccessTokenClaims = { memberId: string; sessionId: string };

const ISSUER = 'searchnest';
const AUDIENCE = 'searchnest-dashboard';

@Injectable()
export class AccessTokens {
  private readonly key: Uint8Array;

  constructor(@Inject(CONFIG) config: Config) {
    this.key = new TextEncoder().encode(config.jwtSecret);
  }

  sign({ memberId, sessionId }: AccessTokenClaims): Promise<string> {
    return new SignJWT({ sid: sessionId })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(memberId)
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${SessionPolicy.ACCESS_TOKEN_LIFETIME_SECONDS}s`)
      .sign(this.key);
  }

  async verify(token: string): Promise<AccessTokenClaims | undefined> {
    try {
      const { payload } = await jwtVerify(token, this.key, {
        issuer: ISSUER,
        audience: AUDIENCE,
        algorithms: ['HS256'],
      });
      if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') return undefined;
      return { memberId: payload.sub, sessionId: payload.sid };
    } catch {
      return undefined;
    }
  }
}
