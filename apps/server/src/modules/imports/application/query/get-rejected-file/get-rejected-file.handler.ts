import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { FILE_STORAGE, type FileStorage } from '@/platform/storage/file-storage.js';
import {
  ImportNotFoundError,
  RejectedFileUnavailableError,
} from '@/modules/imports/domain/error/imports.errors.js';
import { ImportPolicy } from '@/modules/imports/domain/policy/import.policy.js';
import { RejectedFiles } from '@/modules/imports/infrastructure/files/rejected-files.js';
import { ImportRows } from '@/modules/imports/application/query/import-rows.js';
import { GetRejectedFileQuery } from './get-rejected-file.query.js';
import type { RejectedFileResult } from './get-rejected-file.result.js';

@QueryHandler(GetRejectedFileQuery)
export class GetRejectedFileHandler implements IQueryHandler<GetRejectedFileQuery> {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
    private readonly rejectedFiles: RejectedFiles,
  ) {}

  async execute(query: GetRejectedFileQuery): Promise<RejectedFileResult> {
    const item = await ImportRows.withUpload(this.dataSource.manager)
      .where('import.id = :importId', { importId: query.importId })
      .andWhere('import.workspace_id = :workspaceId', { workspaceId: query.workspaceId })
      .andWhere('import.index_id = :indexId', { indexId: query.indexId })
      .getOne();
    if (!item) throw new ImportNotFoundError();
    const key = item.rejectedFileKey;
    if (!key || !(await this.storage.stat(key))) throw new RejectedFileUnavailableError();

    const lifetime = ImportPolicy.REJECTED_FILE_LINK_SECONDS;
    const url = await this.storage.createDownloadUrl({
      key,
      fileName: this.rejectedFiles.downloadName(item.upload?.fileName ?? null, key),
      expiresInSeconds: lifetime,
    });
    return { url, expiresAt: new Date(Date.now() + lifetime * 1000) };
  }
}
