import { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';
import type { UploadEntity } from '@/modules/imports/infrastructure/database/entity/upload.entity.js';

export const UploadMapper = {
  toDomain(row: UploadEntity): Upload {
    return Upload.restore({
      id: row.id,
      workspaceId: row.workspaceId,
      indexId: row.indexId,
      storageKey: row.storageKey,
      fileName: row.fileName,
      format: UploadFormat.restore(row.format),
      sizeBytes: row.sizeBytes,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
      createdByMemberId: row.createdByMemberId,
    });
  },

  toPersistence(upload: Upload): Partial<UploadEntity> {
    return {
      id: upload.id,
      workspaceId: upload.workspaceId,
      indexId: upload.indexId,
      storageKey: upload.storageKey,
      fileName: upload.fileName,
      format: upload.format.name,
      sizeBytes: upload.sizeBytes,
      expiresAt: upload.expiresAt,
      usedAt: upload.usedAt,
      createdByMemberId: upload.createdByMemberId,
    };
  },
};
