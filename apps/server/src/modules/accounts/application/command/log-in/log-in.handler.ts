import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Session } from '../../../domain/entity/session.entity.js';
import {
  EmailNotVerifiedError,
  InvalidCredentialsError,
} from '../../../domain/error/accounts.errors.js';
import type { MemberRepository } from '../../../domain/repository/member.repository.interface.js';
import type { SessionRepository } from '../../../domain/repository/session.repository.interface.js';
import { EmailAddress } from '../../../domain/value-object/email-address.value-object.js';
import { PasswordHasher } from '../../../infrastructure/security/password-hasher.js';
import {
  type IssuedTokens,
  SessionTokenIssuer,
} from '../../../infrastructure/security/session-token-issuer.js';
import { TokenSecrets } from '../../../infrastructure/security/token-secrets.js';
import { LogInCommand } from './log-in.command.js';
import { MEMBER_REPOSITORY, SESSION_REPOSITORY } from '../../../accounts.tokens.js';

@CommandHandler(LogInCommand)
export class LogInHandler implements ICommandHandler<LogInCommand> {
  constructor(
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    private readonly passwords: PasswordHasher,
    private readonly secrets: TokenSecrets,
    private readonly sessionTokens: SessionTokenIssuer,
  ) {}

  async execute(command: LogInCommand): Promise<IssuedTokens> {
    const member = await this.members.findByEmail(EmailAddress.from(command.email));
    const passwordMatches = member
      ? await this.passwords.verify(member.passwordHash, command.password)
      : await this.passwords.verifyAgainstNothing(command.password);
    if (!member || !passwordMatches) throw new InvalidCredentialsError();
    if (!member.isEmailVerified) throw new EmailNotVerifiedError();

    const secret = this.secrets.generate();
    const session = Session.start({
      memberId: member.id,
      tokenHash: this.secrets.hash(secret),
      userAgent: command.client.userAgent,
      ip: command.client.ip,
      now: new Date(),
    });
    await this.sessions.insert(session);
    return this.sessionTokens.issue(session, secret);
  }
}
