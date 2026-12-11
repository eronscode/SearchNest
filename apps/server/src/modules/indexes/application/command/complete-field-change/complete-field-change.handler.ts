import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { CompleteFieldChangeCommand } from './complete-field-change.command.js';

@CommandHandler(CompleteFieldChangeCommand)
export class CompleteFieldChangeHandler implements ICommandHandler<CompleteFieldChangeCommand> {
  private readonly logger = new Logger(CompleteFieldChangeHandler.name);

  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: CompleteFieldChangeCommand): Promise<void> {
    let alias: string | undefined;
    let previous: string[] = [];
    try {
      await this.transactions.run(async () => {
        const index = await this.indexes.findById(command.workspaceId, command.indexId, {
          lock: true,
        });
        if (!index) throw new IndexNotFoundError();
        index.applyFieldChange(command.changes, new Date());
        await this.indexes.save(index);
        await this.indexes.saveFields(index);
        if (command.rebuilt) {
          const storage = index.storageName(command.jobId);
          await this.searchIndexes.refresh(storage);
          alias = index.searchIndexName;
          previous = await this.searchIndexes.moveAlias(alias, [storage]);
        }
      });
    } catch (error) {
      if (alias && previous.length > 0) {
        await this.searchIndexes.moveAlias(alias, previous).catch((revertError: unknown) => {
          this.logger.error(`Switching ${alias} back failed: ${String(revertError)}`);
        });
      }
      throw error;
    }
    await this.searchIndexes.deleteStorages(previous);
  }
}
