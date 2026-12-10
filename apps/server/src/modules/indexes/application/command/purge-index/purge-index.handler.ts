import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { PurgeIndexCommand } from './purge-index.command.js';

@CommandHandler(PurgeIndexCommand)
export class PurgeIndexHandler implements ICommandHandler<PurgeIndexCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  execute(command: PurgeIndexCommand): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
        includeHidden: true,
      });
      if (!index) return;
      await this.searchIndexes.removeAll(index.searchIndexName);
      await this.indexes.delete(index);
    });
  }
}
