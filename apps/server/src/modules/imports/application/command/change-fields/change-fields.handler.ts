import { Inject } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { PlanFieldChangeCommand } from '@/modules/indexes/index.js';
import { Transactions } from '@/platform/database/transactions.js';
import { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';
import { IndexBusyError } from '@/modules/imports/domain/error/imports.errors.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import type { OutboxRepository } from '@/modules/imports/domain/repository/outbox.repository.interface.js';
import { IMPORT_REPOSITORY, OUTBOX_REPOSITORY } from '@/modules/imports/imports.tokens.js';
import { ChangeFieldsCommand } from './change-fields.command.js';

@CommandHandler(ChangeFieldsCommand)
export class ChangeFieldsHandler implements ICommandHandler<ChangeFieldsCommand> {
  constructor(
    private readonly transactions: Transactions,
    private readonly commandBus: CommandBus,
    @Inject(IMPORT_REPOSITORY) private readonly imports: ImportRepository,
    @Inject(OUTBOX_REPOSITORY) private readonly outbox: OutboxRepository,
  ) {}

  execute(command: ChangeFieldsCommand): Promise<{ id: string } | null> {
    return this.transactions.run(async () => {
      const changes = await this.commandBus.execute(
        new PlanFieldChangeCommand(
          command.workspaceId,
          command.indexId,
          command.fieldsVersion,
          command.fields,
        ),
      );
      if (changes.length === 0) return null;
      if (await this.imports.hasUnfinished(command.indexId)) throw new IndexBusyError();
      const job = Import.forFieldChange(changes, {
        workspaceId: command.workspaceId,
        indexId: command.indexId,
        memberId: command.memberId,
        now: new Date(),
      });
      await this.imports.insert(job);
      await this.outbox.add(OutboxMessage.importQueued(command.indexId, job.id));
      return { id: job.id };
    });
  }
}
