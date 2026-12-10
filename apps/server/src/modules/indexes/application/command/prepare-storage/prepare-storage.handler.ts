import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { newId } from '@/shared/ids.js';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { PrepareStorageCommand } from './prepare-storage.command.js';

@CommandHandler(PrepareStorageCommand)
export class PrepareStorageHandler implements ICommandHandler<PrepareStorageCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: PrepareStorageCommand): Promise<void> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId);
    if (!index) throw new IndexNotFoundError();
    if (!index.isReady) throw new IndexNotReadyError();
    await this.searchIndexes.ensure(
      index.searchIndexName,
      index.storageName(newId()),
      index.fields,
    );
  }
}
