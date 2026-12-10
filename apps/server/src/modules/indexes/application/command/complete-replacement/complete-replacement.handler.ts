import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { CompleteReplacementCommand } from './complete-replacement.command.js';

@CommandHandler(CompleteReplacementCommand)
export class CompleteReplacementHandler implements ICommandHandler<CompleteReplacementCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  execute(command: CompleteReplacementCommand): Promise<{ previousRecordCount: number }> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) throw new IndexNotFoundError();
      const previousRecordCount = await this.searchIndexes.recordCount(index.searchIndexName);
      await this.searchIndexes.swap(index.searchIndexName, index.storageName(command.jobId));
      index.recordsWritten(new Date());
      await this.indexes.save(index);
      return { previousRecordCount };
    });
  }
}
