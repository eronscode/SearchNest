import { Inject, Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { GetIndexQuery, WriteRecordsCommand } from '@/modules/indexes/index.js';
import { Transactions } from '@/platform/database/transactions.js';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import type { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { RejectedRecord } from '@/modules/imports/domain/entity/rejected-record.entity.js';
import type { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';
import { ImportPolicy } from '@/modules/imports/domain/policy/import.policy.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import type { RejectedRecordRepository } from '@/modules/imports/domain/repository/rejected-record.repository.interface.js';
import type { UploadRepository } from '@/modules/imports/domain/repository/upload.repository.interface.js';
import {
  type RejectedFileWriter,
  RejectedFiles,
} from '@/modules/imports/infrastructure/files/rejected-files.js';
import type {
  ReadRow,
  RecordReader,
} from '@/modules/imports/infrastructure/parsing/record-reader.js';
import { RecordReaders } from '@/modules/imports/infrastructure/parsing/record-readers.js';
import {
  IMPORT_REPOSITORY,
  REJECTED_RECORD_REPOSITORY,
  UPLOAD_REPOSITORY,
} from '@/modules/imports/imports.tokens.js';
import { ProcessImportCommand } from './process-import.command.js';

type Rejection = {
  rowNumber: number;
  recordId: string | null;
  field: string | null;
  value: string | null;
  reason: string;
  raw: Record<string, unknown>;
};

type Run = {
  item: Import;
  upload: Upload;
  reader: RecordReader;
  signal?: AbortSignal;
  rejectedFile?: RejectedFileWriter;
  previewCount: number;
};

@CommandHandler(ProcessImportCommand)
export class ProcessImportHandler implements ICommandHandler<ProcessImportCommand> {
  private readonly logger = new Logger(ProcessImportHandler.name);

  constructor(
    private readonly transactions: Transactions,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @Inject(IMPORT_REPOSITORY) private readonly imports: ImportRepository,
    @Inject(UPLOAD_REPOSITORY) private readonly uploads: UploadRepository,
    @Inject(REJECTED_RECORD_REPOSITORY) private readonly rejectedRecords: RejectedRecordRepository,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
    private readonly readers: RecordReaders,
    private readonly rejectedFiles: RejectedFiles,
  ) {}

  async execute({ importId, options }: ProcessImportCommand): Promise<void> {
    const item = await this.start(importId);
    if (!item) return;

    let run: Run | undefined;
    try {
      run = await this.open(item, options.signal);
      await this.readAll(run);
      await run.rejectedFile?.close();
      const rejectedFileKey = run.rejectedFile?.key ?? null;
      await this.finish(item.id, (current) => current.succeed(new Date(), rejectedFileKey));
    } catch (error) {
      run?.rejectedFile?.abort();
      const failure = this.failureOf(error, options.lastAttempt ?? false);
      if (!failure) throw error;
      await this.finish(item.id, (current) => current.fail(new Date(), failure.message));
    }
  }

  private failureOf(error: unknown, lastAttempt: boolean): ImportFailedError | undefined {
    if (error instanceof ImportFailedError) {
      this.logger.warn(`An import failed: ${error.message}`);
      return error;
    }
    if (!lastAttempt) return undefined;
    this.logger.error(`An import failed on its last try: ${String(error)}`);
    return ImportFailedError.unexpected();
  }

  private start(importId: string): Promise<Import | undefined> {
    return this.transactions.run(async () => {
      const item = await this.imports.findById(importId, { lock: true });
      if (!item || !item.start(new Date())) return undefined;
      await this.rejectedRecords.deleteForImport(item.id);
      await this.imports.save(item);
      return item;
    });
  }

  private async open(item: Import, signal?: AbortSignal): Promise<Run> {
    const index = await this.queryBus.execute(new GetIndexQuery(item.workspaceId, item.indexId));
    if (!index || index.status !== 'ready') {
      throw new ImportFailedError('The index was deleted or its fields are not confirmed');
    }
    const upload = item.uploadId
      ? await this.uploads.findById(item.workspaceId, item.uploadId)
      : undefined;
    if (!upload || !(await this.storage.stat(upload.storageKey))) {
      throw new ImportFailedError('The uploaded file is no longer available');
    }
    const source = await this.storage.read(upload.storageKey);
    return {
      item,
      upload,
      reader: this.readers.open(source, upload.format),
      signal,
      previewCount: 0,
    };
  }

  private async readAll(run: Run): Promise<void> {
    let batch: ReadRow[] = [];
    for await (const row of run.reader.rows()) {
      batch.push(row);
      if (batch.length >= ImportPolicy.BATCH_SIZE) {
        await this.writeBatch(run, batch);
        batch = [];
      }
    }
    await this.writeBatch(run, batch);
  }

  private async writeBatch(run: Run, rows: readonly ReadRow[]): Promise<void> {
    run.signal?.throwIfAborted();
    const valid = rows.filter((row) => 'record' in row);
    const rejections: Rejection[] = rows.flatMap((row) =>
      'problem' in row
        ? [
            {
              rowNumber: row.rowNumber,
              recordId: null,
              field: null,
              value: null,
              reason: row.problem,
              raw: row.raw,
            },
          ]
        : [],
    );

    const result =
      valid.length > 0
        ? await this.commandBus.execute(
            new WriteRecordsCommand(
              run.item.workspaceId,
              run.item.indexId,
              run.item.id,
              valid.map((row) => row.record),
            ),
          )
        : { createdCount: 0, updatedCount: 0, rejected: [], conversions: {} };

    for (const rejected of result.rejected) {
      const row = valid[rejected.position]!;
      rejections.push({ ...rejected, rowNumber: row.rowNumber, raw: row.record });
    }
    rejections.sort((a, b) => a.rowNumber - b.rowNumber);

    if (rejections.length > 0) {
      run.rejectedFile ??= this.rejectedFiles.open(
        this.rejectedFiles.keyFor({
          workspaceId: run.item.workspaceId,
          indexId: run.item.indexId,
          importId: run.item.id,
          format: run.upload.format,
        }),
        run.upload.format,
        run.reader.columns,
      );
      for (const rejection of rejections) await run.rejectedFile.add(rejection);
    }

    const room = Math.max(0, ImportPolicy.REJECTED_PREVIEW_LIMIT - run.previewCount);
    const previews = rejections.slice(0, room).map((rejection) =>
      RejectedRecord.create({
        importId: run.item.id,
        rowNumber: rejection.rowNumber,
        recordId: rejection.recordId,
        field: rejection.field,
        value: rejection.value,
        reason: rejection.reason,
        record: rejection.raw,
      }),
    );
    run.previewCount += previews.length;

    await this.transactions.run(async () => {
      const current = await this.imports.findById(run.item.id, { lock: true });
      if (!current) return;
      current.recordBatch({
        receivedCount: rows.length,
        createdCount: result.createdCount,
        updatedCount: result.updatedCount,
        rejected: rejections,
        conversions: result.conversions,
        bytesRead: run.reader.bytesRead,
      });
      await this.imports.save(current);
      await this.rejectedRecords.add(previews);
    });
  }

  private finish(importId: string, change: (item: Import) => void): Promise<void> {
    return this.transactions.run(async () => {
      const current = await this.imports.findById(importId, { lock: true });
      if (!current) return;
      change(current);
      await this.imports.save(current);
    });
  }
}
