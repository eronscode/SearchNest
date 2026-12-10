import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import { RecordConversionPolicy } from '@/modules/indexes/domain/policy/record-conversion.policy.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import {
  RecordWriter,
  type RecordToWrite,
} from '@/modules/indexes/infrastructure/search/record-writer.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import {
  type WriteRejection,
  WriteRecordsCommand,
  type WriteRecordsResult,
} from './write-records.command.js';

@CommandHandler(WriteRecordsCommand)
export class WriteRecordsHandler implements ICommandHandler<WriteRecordsCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    private readonly writer: RecordWriter,
  ) {}

  async execute(command: WriteRecordsCommand): Promise<WriteRecordsResult> {
    const index = await this.indexes.findById(command.workspaceId, command.indexId);
    if (!index) throw new IndexNotFoundError();
    if (!index.isReady) throw new IndexNotReadyError();

    const toWrite: RecordToWrite[] = [];
    const positions: number[] = [];
    const rejected: WriteRejection[] = [];
    const conversions: Record<string, number> = {};

    command.records.forEach((raw, position) => {
      const result = RecordConversionPolicy.convert(index.fields, raw);
      if (!result.ok) {
        rejected.push({ position, recordId: result.recordId, ...result.rejection });
        return;
      }
      toWrite.push({ id: result.id, document: result.document });
      positions.push(position);
      for (const field of result.convertedFields)
        conversions[field] = (conversions[field] ?? 0) + 1;
    });

    let createdCount = 0;
    let updatedCount = 0;
    const outcomes = await this.writer.write(
      command.replacementId ? index.storageName(command.replacementId) : index.searchIndexName,
      toWrite,
    );
    outcomes.forEach((outcome, item) => {
      if (outcome === 'created') createdCount++;
      else if (outcome === 'updated') updatedCount++;
      else {
        rejected.push({
          position: positions[item]!,
          recordId: toWrite[item]!.id,
          field: null,
          value: null,
          reason: 'Could not be saved',
        });
      }
    });

    if (createdCount + updatedCount > 0 && !command.replacementId) {
      await this.recordWrite(command);
    }

    rejected.sort((a, b) => a.position - b.position);
    return { createdCount, updatedCount, rejected, conversions };
  }

  private recordWrite(command: WriteRecordsCommand): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) return;
      index.recordsWritten(new Date());
      await this.indexes.save(index);
    });
  }
}
