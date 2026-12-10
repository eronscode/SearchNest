import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { DefineFieldsCommand } from './define-fields.command.js';

@CommandHandler(DefineFieldsCommand)
export class DefineFieldsHandler implements ICommandHandler<DefineFieldsCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
  ) {}

  execute(command: DefineFieldsCommand): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) throw new IndexNotFoundError();
      if (!index.defineFields(command.fields)) return;
      await this.indexes.save(index);
      await this.indexes.saveFields(index);
    });
  }
}
