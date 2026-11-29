import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { InvalidSessionError } from '@/modules/accounts/domain/error/accounts.errors.js';
import type { MemberRepository } from '@/modules/accounts/domain/repository/member.repository.interface.js';
import { UpdateMeCommand } from './update-me.command.js';
import { MEMBER_REPOSITORY } from '@/modules/accounts/accounts.tokens.js';

@CommandHandler(UpdateMeCommand)
export class UpdateMeHandler implements ICommandHandler<UpdateMeCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(MEMBER_REPOSITORY) private readonly members: MemberRepository,
  ) {}

  execute(command: UpdateMeCommand): Promise<void> {
    return this.transactions.run(async () => {
      const member = await this.members.findById(command.memberId, { lock: true });
      if (!member) throw new InvalidSessionError();
      member.changeName(command.firstName, command.lastName);
      await this.members.save(member);
    });
  }
}
