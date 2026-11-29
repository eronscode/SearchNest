import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { UnknownField } from '@/modules/indexes/domain/entity/unknown-field.entity.js';
import {
  IndexNotFoundError,
  IndexNotReadyError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import { RecordConversionPolicy } from '@/modules/indexes/domain/policy/record-conversion.policy.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import type { UnknownFieldRepository } from '@/modules/indexes/domain/repository/unknown-field.repository.interface.js';
import {
  RecordWriter,
  type RecordToWrite,
} from '@/modules/indexes/infrastructure/search/record-writer.js';
import { INDEX_REPOSITORY, UNKNOWN_FIELD_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import {
  type WriteRejection,
  WriteRecordsCommand,
  type WriteRecordsResult,
} from './write-records.command.js';

type UnknownSighting = { count: number; values: unknown[] };

@CommandHandler(WriteRecordsCommand)
export class WriteRecordsHandler implements ICommandHandler<WriteRecordsCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    @Inject(UNKNOWN_FIELD_REPOSITORY) private readonly unknownFields: UnknownFieldRepository,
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
    const sightings = new Map<string, UnknownSighting>();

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
      for (const [name, value] of Object.entries(result.unknownFields)) {
        const sighting = sightings.get(name) ?? { count: 0, values: [] };
        sighting.count++;
        if (sighting.values.length < UnknownField.MAX_EXAMPLES) sighting.values.push(value);
        sightings.set(name, sighting);
      }
    });

    let createdCount = 0;
    let updatedCount = 0;
    const outcomes = await this.writer.write(index.searchIndexName, toWrite);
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

    if (createdCount + updatedCount > 0) {
      await this.recordWrite(command, sightings);
    }

    rejected.sort((a, b) => a.position - b.position);
    return { createdCount, updatedCount, rejected, conversions };
  }

  private recordWrite(
    command: WriteRecordsCommand,
    sightings: ReadonlyMap<string, UnknownSighting>,
  ): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) return;
      index.recordsWritten(new Date());
      await this.indexes.save(index);

      const names = [...sightings.keys()];
      const existing = await this.unknownFields.findByNames(index.id, names, { lock: true });
      const fields = names.map((name) => {
        const field =
          existing.find((known) => known.name === name) ??
          UnknownField.discover({ indexId: index.id, name, importId: command.importId });
        const sighting = sightings.get(name)!;
        field.seen(sighting.count, sighting.values);
        return field;
      });
      await this.unknownFields.save(fields);
    });
  }
}
