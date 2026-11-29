import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';
import { AccountEmails } from '@/modules/accounts/infrastructure/email/account-emails.js';
import { MemberTokenIssuer } from '@/modules/accounts/infrastructure/security/member-token-issuer.js';
import { RequestPasswordResetCommand } from './request-password-reset.command.js';
import { MEMBER_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(RequestPasswordResetCommand)
export class RequestPasswordResetHandler implements ICommandHandler<RequestPasswordResetCommand> {
  private readonly logger = new Logger(RequestPasswordResetHandler.name);

  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
    private readonly memberTokens: MemberTokenIssuer,
    private readonly emails: AccountEmails,
  ) {}

  async execute(command: RequestPasswordResetCommand): Promise<void> {
    const member = await this.members.findByEmail(EmailAddress.from(command.email));
    if (!member) return;

    const token = await this.transactions.run(() =>
      this.memberTokens.issue(member.id, 'password_reset'),
    );
    try {
      await this.emails.sendPasswordReset(member.email.value, token);
    } catch (error) {
      this.logger.error(`Queueing an email failed: ${String(error)}`);
    }
  }
}
