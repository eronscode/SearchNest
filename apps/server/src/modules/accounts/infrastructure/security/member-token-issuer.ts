import { Inject, Injectable } from '@nestjs/common';
import { MemberToken } from '@/modules/accounts/domain/entity/member-token.entity.js';
import type { MemberTokenPurpose } from '@/modules/accounts/domain/policy/member-token.policy.js';
import type { MemberTokenRepository } from '@/modules/accounts/domain/repository/member-token.repository.interface.js';
import { TokenSecrets } from './token-secrets.js';
import { MEMBER_TOKEN_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@Injectable()
export class MemberTokenIssuer {
  constructor(
    private readonly secrets: TokenSecrets,
    @Inject(MEMBER_TOKEN_REPOSITORY) private readonly tokens: MemberTokenRepository,
  ) {}

  async issue(memberId: string, purpose: MemberTokenPurpose, now = new Date()): Promise<string> {
    await this.tokens.invalidateUnused(memberId, purpose, now);
    const token = this.secrets.generate();
    await this.tokens.insert(
      MemberToken.issue({
        memberId,
        purpose,
        tokenHash: this.secrets.hash(token),
        now,
      }),
    );
    return token;
  }
}
