import {
  Import,
  type ImportSource,
  type ImportStatus,
} from '@/modules/imports/domain/entity/import.entity.js';
import type { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';

export const ImportMapper = {
  toDomain(row: ImportEntity): Import {
    return Import.restore({
      id: row.id,
      workspaceId: row.workspaceId,
      indexId: row.indexId,
      source: row.source as ImportSource,
      status: row.status as ImportStatus,
      uploadId: row.uploadId,
      apiKeyId: row.apiKeyId,
      createdByMemberId: row.createdByMemberId,
      receivedCount: row.receivedCount,
      createdCount: row.createdCount,
      updatedCount: row.updatedCount,
      rejectedCount: row.rejectedCount,
      bytesRead: row.bytesRead,
      conversions: row.conversions,
      rejections: row.rejections,
      failureReason: row.failureReason,
      rejectedFileKey: row.rejectedFileKey,
      createdAt: row.createdAt,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
    });
  },

  toPersistence(item: Import): Partial<ImportEntity> {
    return {
      id: item.id,
      workspaceId: item.workspaceId,
      indexId: item.indexId,
      source: item.source,
      status: item.status,
      uploadId: item.uploadId,
      apiKeyId: item.apiKeyId,
      createdByMemberId: item.createdByMemberId,
      receivedCount: item.receivedCount,
      createdCount: item.createdCount,
      updatedCount: item.updatedCount,
      rejectedCount: item.rejectedCount,
      bytesRead: item.bytesRead,
      conversions: { ...item.conversions },
      rejections: item.rejections.map((group) => ({ ...group })),
      failureReason: item.failureReason,
      rejectedFileKey: item.rejectedFileKey,
      createdAt: item.createdAt,
      startedAt: item.startedAt,
      finishedAt: item.finishedAt,
    };
  },
};
