import { Inject } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { GetIndexQuery, StartOverCommand } from '@/modules/indexes/index.js';
import { Transactions } from '@/platform/database/transactions.js';
import { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/imports/domain/error/imports.errors.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import type { OutboxRepository } from '@/modules/imports/domain/repository/outbox.repository.interface.js';
import { IMPORT_REPOSITORY, OUTBOX_REPOSITORY } from '@/modules/imports/imports.tokens.js';
import { QueueIndexJobCommand } from './queue-index-job.command.js';

@CommandHandler(QueueIndexJobCommand)
export class QueueIndexJobHandler implements ICommandHandler<QueueIndexJobCommand> {
  constructor(
    private readonly transactions: Transactions,
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    @Inject(IMPORT_REPOSITORY) private readonly imports: ImportRepository,
    @Inject(OUTBOX_REPOSITORY) private readonly outbox: OutboxRepository,
  ) {}

  async execute(command: QueueIndexJobCommand): Promise<{ id: string }> {
    const index = await this.queryBus.execute(
      new GetIndexQuery(command.workspaceId, command.indexId),
    );
    if (!index) throw new IndexNotFoundError();
    if (index.status !== 'ready') throw new IndexNotReadyError();

    return this.transactions.run(async () => {
      if (command.kind === 'start_over') {
        await this.commandBus.execute(new StartOverCommand(command.workspaceId, index.id));
      }
      const job = Import.forIndex(command.kind, {
        workspaceId: command.workspaceId,
        indexId: index.id,
        memberId: command.memberId,
        now: new Date(),
      });
      await this.imports.insert(job);
      await this.outbox.add(OutboxMessage.importQueued(index.id, job.id));
      return { id: job.id };
    });
  }
}
