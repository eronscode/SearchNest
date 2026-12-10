import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { rewritesRecords } from '@/modules/indexes/domain/value-object/field-change.value-object.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { PrepareFieldChangeCommand } from './prepare-field-change.command.js';

@CommandHandler(PrepareFieldChangeCommand)
export class PrepareFieldChangeHandler implements ICommandHandler<PrepareFieldChangeCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
  ) {}

  async execute(command: PrepareFieldChangeCommand): Promise<{ rebuild: boolean }> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId);
    if (!index) throw new IndexNotFoundError();
    if (!index.isReady) throw new IndexNotReadyError();
    const fields = index.fieldsAfter(command.changes);
    const storage = index.storageName(command.jobId);
    if (!rewritesRecords(command.changes)) {
      await this.searchIndexes.ensure(index.searchIndexName, storage, fields);
      return { rebuild: false };
    }
    await this.searchIndexes.refresh(index.searchIndexName);
    await this.searchIndexes.createSpare(storage, fields);
    return { rebuild: true };
  }
}
