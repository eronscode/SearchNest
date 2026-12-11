import type { Import, ImportKind } from '@/modules/imports/domain/entity/import.entity.js';

export interface ImportRepository {
  findById(id: string, options?: { lock?: boolean }): Promise<Import | undefined>;
  findByUploadId(uploadId: string): Promise<Import | undefined>;
  hasUnfinished(indexId: string, options?: { kind?: ImportKind }): Promise<boolean>;
  insert(item: Import): Promise<void>;
  save(item: Import): Promise<void>;
  deleteForIndex(indexId: string, options?: { except?: string }): Promise<void>;
}
