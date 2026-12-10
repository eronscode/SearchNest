import type { Upload } from '@/modules/imports/domain/entity/upload.entity.js';

export interface UploadRepository {
  findById(
    workspaceId: string,
    id: string,
    options?: { lock?: boolean },
  ): Promise<Upload | undefined>;
  insert(upload: Upload): Promise<void>;
  save(upload: Upload): Promise<void>;
  deleteForIndex(indexId: string): Promise<void>;
}
