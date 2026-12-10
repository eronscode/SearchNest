import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { DiscardReplacementCommand } from './discard-replacement.command.js';

@CommandHandler(DiscardReplacementCommand)
export class DiscardReplacementHandler implements ICommandHandler<DiscardReplacementCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: DiscardReplacementCommand): Promise<void> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId, {
      includeHidden: true,
    });
    if (index) {
      await this.searchIndexes.discard(index.searchIndexName, index.storageName(command.jobId));
    }
  }
}
