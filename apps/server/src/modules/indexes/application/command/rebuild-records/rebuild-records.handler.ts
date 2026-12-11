import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import { FieldChangePolicy } from '@/modules/indexes/domain/policy/field-change.policy.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { RecordWriter } from '@/modules/indexes/infrastructure/search/record-writer.js';
import { SearchIndexes } from '@/modules/indexes/infrastructure/search/search-indexes.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { RebuildRecordsCommand, type RebuildRecordsResult } from './rebuild-records.command.js';

@CommandHandler(RebuildRecordsCommand)
export class RebuildRecordsHandler implements ICommandHandler<RebuildRecordsCommand> {
  constructor(
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly searchIndexes: SearchIndexes,
    private readonly writer: RecordWriter,
  ) {}

  async execute(command: RebuildRecordsCommand): Promise<RebuildRecordsResult> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId);
    if (!index) throw new IndexNotFoundError();
    const page = await this.searchIndexes.browse(index.searchIndexName, {
      size: RebuildRecordsCommand.BATCH_SIZE,
      ...(command.after && { after: command.after }),
    });

    const cleared: Record<string, number> = {};
    const records = page.hits.map((hit) => {
      const rewritten = FieldChangePolicy.rewrite(command.changes, hit.source);
      for (const name of rewritten.cleared) cleared[name] = (cleared[name] ?? 0) + 1;
      return { id: hit.id, document: rewritten.document };
    });
    const outcomes = await this.writer.write(index.storageName(command.jobId), records);
    const failed = outcomes.filter((outcome) => outcome === 'failed').length;
    const last = page.hits.at(-1);

    return {
      total: page.total,
      processed: page.hits.length,
      rewritten: outcomes.length - failed,
      failed,
      cleared,
      next: last && page.hits.length === RebuildRecordsCommand.BATCH_SIZE ? last.sort : null,
    };
  }
}
