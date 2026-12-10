import { Inject, Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  ClearStorageCommand,
  DeleteAllRecordsCommand,
  PurgeIndexCommand,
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
      const previousRecordCount = await this.run(job);
      await this.finish(job.id, (current) => current.succeed(new Date(), { previousRecordCount }));
    } catch (error) {
      const failure = ImportFailedError.from(error, options.lastAttempt ?? false);
      if (!failure) throw error;
      this.logger.warn(`An index job failed: ${failure.message} (${String(error)})`);
      await this.finish(job.id, (current) => current.fail(new Date(), failure.message));
    }
  }

  private async run(job: Import): Promise<number | null> {
    switch (job.kind) {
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

  private finish(jobId: string, change: (job: Import) => void): Promise<void> {
    return this.transactions.run(async () => {
      const current = await this.imports.findById(jobId, { lock: true });
      if (!current) return;
      change(current);
      await this.imports.save(current);
    });
  }
}
