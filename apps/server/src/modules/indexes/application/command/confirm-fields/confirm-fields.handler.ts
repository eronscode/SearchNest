import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { ConfirmFieldsCommand } from './confirm-fields.command.js';

@CommandHandler(ConfirmFieldsCommand)
export class ConfirmFieldsHandler implements ICommandHandler<ConfirmFieldsCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  execute(command: ConfirmFieldsCommand): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) throw new IndexNotFoundError();
      index.confirmFields(command.fields);
      await this.searchIndexes.recreate(index.searchIndexName, index.fields);
      await this.indexes.save(index);
      await this.indexes.saveFields(index);
    });
  }
}
