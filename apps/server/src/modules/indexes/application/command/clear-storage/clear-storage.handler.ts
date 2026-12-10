import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { ClearStorageCommand } from './clear-storage.command.js';

@CommandHandler(ClearStorageCommand)
export class ClearStorageHandler implements ICommandHandler<ClearStorageCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: ClearStorageCommand): Promise<void> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId, {
      includeHidden: true,
    });
    if (index) await this.searchIndexes.removeAll(index.searchIndexName);
  }
}
