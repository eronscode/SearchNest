import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { GetIndexQuery } from '@/modules/indexes/index.js';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { Transactions } from '@/platform/database/transactions.js';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import { IndexNotFoundError } from '@/modules/imports/domain/error/imports.errors.js';
import { UploadPolicy } from '@/modules/imports/domain/policy/upload.policy.js';
import type { UploadRepository } from '@/modules/imports/domain/repository/upload.repository.interface.js';
import { UPLOAD_REPOSITORY } from '@/modules/imports/imports.tokens.js';
import { CreateUploadCommand, type CreateUploadResult } from './create-upload.command.js';

@CommandHandler(CreateUploadCommand)
export class CreateUploadHandler implements ICommandHandler<CreateUploadCommand> {
  constructor(
    private readonly transactions: Transactions,
    private readonly queryBus: QueryBus,
    @Inject(UPLOAD_REPOSITORY) private readonly uploads: UploadRepository,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  async execute(command: CreateUploadCommand): Promise<CreateUploadResult> {
    const index = await this.queryBus.execute(
      new GetIndexQuery(command.workspaceId, command.indexId),
    );
    if (!index) throw new IndexNotFoundError();

    const upload = Upload.issue({
      workspaceId: command.workspaceId,
      indexId: index.id,
      fileName: command.fileName,
      sizeBytes: command.sizeBytes,
      createdByMemberId: command.memberId,
      maxBytes: this.config.maxUploadBytes,
      now: new Date(),
    });
    await this.transactions.run(() => this.uploads.insert(upload));

    const target = await this.storage.createUploadUrl({
      key: upload.storageKey,
      contentType: upload.format.contentType,
      sizeBytes: upload.sizeBytes,
      expiresInSeconds: UploadPolicy.URL_LIFETIME_SECONDS,
    });
    return { ...target, uploadId: upload.id };
  }
}
