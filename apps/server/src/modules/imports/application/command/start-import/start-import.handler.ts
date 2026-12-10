import { Inject } from '@nestjs/common';
import { CommandBus, CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { DefineFieldsCommand, GetIndexQuery } from '@/modules/indexes/index.js';
import { Transactions } from '@/platform/database/transactions.js';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { OutboxMessage } from '@/modules/imports/domain/entity/outbox-message.entity.js';
import {
  IndexBusyError,
  IndexNotFoundError,
  IndexNotReadyError,
  UploadIncompleteError,
  UploadNotFoundError,
} from '@/modules/imports/domain/error/imports.errors.js';
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import type { OutboxRepository } from '@/modules/imports/domain/repository/outbox.repository.interface.js';
import type { UploadRepository } from '@/modules/imports/domain/repository/upload.repository.interface.js';
import {
  IMPORT_REPOSITORY,
  OUTBOX_REPOSITORY,
  UPLOAD_REPOSITORY,
} from '@/modules/imports/imports.tokens.js';
import { StartImportCommand } from './start-import.command.js';

@CommandHandler(StartImportCommand)
export class StartImportHandler implements ICommandHandler<StartImportCommand> {
  constructor(
    private readonly transactions: Transactions,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @Inject(UPLOAD_REPOSITORY) private readonly uploads: UploadRepository,
    @Inject(IMPORT_REPOSITORY) private readonly imports: ImportRepository,
    @Inject(OUTBOX_REPOSITORY) private readonly outbox: OutboxRepository,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
  ) {}

  async execute(command: StartImportCommand): Promise<{ id: string }> {
    const index = await this.queryBus.execute(
      new GetIndexQuery(command.workspaceId, command.indexId),
    );
    if (!index) throw new IndexNotFoundError();
    const started = await this.imports.findByUploadId(command.uploadId);
    if (started && started.workspaceId === command.workspaceId && started.indexId === index.id) {
      return { id: started.id };
    }
    if (index.status !== 'ready' && !command.fields) throw new IndexNotReadyError();

    return this.transactions.run(async () => {
      if (await this.imports.hasUnfinished(index.id, { kind: 'change_fields' })) {
        throw new IndexBusyError('Wait for the field changes to finish');
      }
      if (command.fields) {
        await this.commandBus.execute(
          new DefineFieldsCommand(command.workspaceId, index.id, command.fields),
        );
      }
      const upload = await this.uploads.findById(command.workspaceId, command.uploadId, {
        lock: true,
      });
      if (!upload || upload.indexId !== index.id) throw new UploadNotFoundError();
      if (upload.usedAt) {
        const started = await this.imports.findByUploadId(upload.id);
        if (started) return { id: started.id };
      }
      const stored = await this.storage.stat(upload.storageKey);
      if (!stored || stored.sizeBytes !== upload.sizeBytes) throw new UploadIncompleteError();

      const now = new Date();
      upload.use(now);
      const item = Import.fromUpload(upload, command.memberId, now, command.replace);
      await this.uploads.save(upload);
      await this.imports.insert(item);
      await this.outbox.add(OutboxMessage.importQueued(index.id, item.id));
      return { id: item.id };
    });
  }
}
