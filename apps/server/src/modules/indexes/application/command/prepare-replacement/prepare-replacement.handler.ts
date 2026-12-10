import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { PrepareReplacementCommand } from './prepare-replacement.command.js';

@CommandHandler(PrepareReplacementCommand)
export class PrepareReplacementHandler implements ICommandHandler<PrepareReplacementCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: PrepareReplacementCommand): Promise<void> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId);
    if (!index) throw new IndexNotFoundError();
    if (!index.isReady) throw new IndexNotReadyError();
    await this.searchIndexes.createSpare(index.storageName(command.jobId), index.fields);
  }
}
