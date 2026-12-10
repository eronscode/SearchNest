import {
  Import,
  type ImportKind,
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
      kind: row.kind as ImportKind,
      source: row.source as ImportSource | null,
      replace: row.replace,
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
      previousRecordCount: row.previousRecordCount,
      fieldChanges: row.fieldChanges,
      clearedValues: row.clearedValues,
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
      kind: item.kind,
      source: item.source,
      replace: item.replace,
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
      previousRecordCount: item.previousRecordCount,
      fieldChanges: item.fieldChanges.map((change) => ({ ...change })),
      clearedValues: { ...item.clearedValues },
      createdAt: item.createdAt,
      startedAt: item.startedAt,
      finishedAt: item.finishedAt,
    };
  },
};
