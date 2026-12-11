import { Inject, Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  ClearStorageCommand,
  CompleteFieldChangeCommand,
  DeleteAllRecordsCommand,
  DiscardReplacementCommand,
  PrepareFieldChangeCommand,
  PurgeIndexCommand,
  RebuildRecordsCommand,
  type RebuildRecordsResult,
} from '@/modules/indexes/index.js';
import { Transactions } from '@/platform/database/transactions.js';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import type { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import type { UploadRepository } from '@/modules/imports/domain/repository/upload.repository.interface.js';
import { RejectedFiles } from '@/modules/imports/infrastructure/files/rejected-files.js';
import { IMPORT_REPOSITORY, UPLOAD_REPOSITORY } from '@/modules/imports/imports.tokens.js';
import { RunIndexJobCommand } from './run-index-job.command.js';

@CommandHandler(RunIndexJobCommand)
export class RunIndexJobHandler implements ICommandHandler<RunIndexJobCommand> {
  private readonly logger = new Logger(RunIndexJobHandler.name);

  constructor(
    private readonly transactions: Transactions,
    private readonly commandBus: CommandBus,
    @Inject(IMPORT_REPOSITORY) private readonly imports: ImportRepository,
    @Inject(UPLOAD_REPOSITORY) private readonly uploads: UploadRepository,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
    private readonly rejectedFiles: RejectedFiles,
  ) {}

  async execute({ jobId, options }: RunIndexJobCommand): Promise<void> {
    const job = await this.imports.findById(jobId);
    if (!job) return;
    try {
      const previousRecordCount = await this.run(job, options.signal);
      await this.update(job.id, (current) => current.succeed(new Date(), { previousRecordCount }));
    } catch (error) {
      if (job.kind === 'change_fields') await this.discardStorage(job);
      const failure = ImportFailedError.from(error, options.lastAttempt ?? false);
      if (!failure) throw error;
      this.logger.warn(`An index job failed: ${failure.message} (${String(error)})`);
      await this.update(job.id, (current) => current.fail(new Date(), failure.message));
    }
  }

  private async run(job: Import, signal?: AbortSignal): Promise<number | null> {
    switch (job.kind) {
      case 'change_fields':
        return this.changeFields(job, signal);
      case 'delete_records': {
        const { previousRecordCount } = await this.commandBus.execute(
          new DeleteAllRecordsCommand(job.workspaceId, job.indexId, job.id),
        );
        return previousRecordCount;
      }
      case 'start_over':
        await this.commandBus.execute(new ClearStorageCommand(job.workspaceId, job.indexId));
        return null;
      case 'delete_index':
        await this.deleteIndex(job);
        return null;
      default:
        throw new Error(`An import of kind ${job.kind} is not an index job`);
    }
  }

  private async changeFields(job: Import, signal?: AbortSignal): Promise<number | null> {
    const { rebuild } = await this.commandBus.execute(
      new PrepareFieldChangeCommand(job.workspaceId, job.indexId, job.id, job.fieldChanges),
    );
    let total: number | null = null;
    let after: unknown[] | null = null;
    while (rebuild) {
      signal?.throwIfAborted();
      const batch: RebuildRecordsResult = await this.commandBus.execute(
        new RebuildRecordsCommand(job.workspaceId, job.indexId, job.id, job.fieldChanges, after),
      );
      if (batch.failed > 0) {
        throw new ImportFailedError('Some records could not be rewritten, so nothing was changed');
      }
      total = batch.total;
      await this.update(job.id, (current) => current.recordRebuild(batch));
      if (!batch.next) break;
      after = batch.next;
    }
    await this.commandBus.execute(
      new CompleteFieldChangeCommand(
        job.workspaceId,
        job.indexId,
        job.id,
        job.fieldChanges,
        rebuild,
      ),
    );
    return total;
  }

  private async discardStorage(job: Import): Promise<void> {
    await this.commandBus
      .execute(new DiscardReplacementCommand(job.workspaceId, job.indexId, job.id))
      .catch((error: unknown) => {
        this.logger.warn(`Discarding a field change failed: ${String(error)}`);
      });
  }

  private async deleteIndex(job: Import): Promise<void> {
    await this.storage.deletePrefix(Upload.folder(job.workspaceId, job.indexId));
    await this.storage.deletePrefix(this.rejectedFiles.folderFor(job.workspaceId, job.indexId));
    await this.transactions.run(async () => {
      await this.imports.deleteForIndex(job.indexId, { except: job.id });
      await this.uploads.deleteForIndex(job.indexId);
    });
    await this.commandBus.execute(new PurgeIndexCommand(job.workspaceId, job.indexId));
    await this.transactions.run(() => this.imports.deleteForIndex(job.indexId));
  }

  private update(jobId: string, change: (job: Import) => void): Promise<void> {
    return this.transactions.run(async () => {
      const current = await this.imports.findById(jobId, { lock: true });
      if (!current) return;
      change(current);
      await this.imports.save(current);
    });
  }
}
