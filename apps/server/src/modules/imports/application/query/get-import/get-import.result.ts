import type {
  ImportKind,
  ImportSource,
  ImportStatus,
  RejectionGroup,
} from '@/modules/imports/domain/entity/import.entity.js';
import type { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';

export type ImportCreator = { id: string; name: string | null };

export type ImportResult = {
  id: string;
  indexId: string;
  kind: ImportKind;
  source: ImportSource | null;
  replace: boolean;
  status: ImportStatus;
  fileName: string | null;
  sizeBytes: number | null;
  progress: number;
  createdBy: ImportCreator | null;
  receivedCount: number;
  createdCount: number;
  updatedCount: number;
  rejectedCount: number;
  conversions: { field: string; count: number }[];
  rejections: RejectionGroup[];
  failureReason: string | null;
  hasRejectedFile: boolean;
  previousRecordCount: number | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
};

function progressOf(row: ImportEntity): number {
  if (row.status === 'succeeded') return 1;
  if (!row.upload || row.upload.sizeBytes === 0) return 0;
  return Math.min(1, row.bytesRead / row.upload.sizeBytes);
}

export const ImportResultMapper = {
  fromRow(row: ImportEntity, names: ReadonlyMap<string, string>): ImportResult {
    return {
      id: row.id,
      indexId: row.indexId,
      kind: row.kind as ImportKind,
      source: row.source as ImportSource | null,
      replace: row.replace,
      status: row.status as ImportStatus,
      fileName: row.upload?.fileName ?? null,
      sizeBytes: row.upload?.sizeBytes ?? null,
      progress: progressOf(row),
      createdBy: row.createdByMemberId
        ? { id: row.createdByMemberId, name: names.get(row.createdByMemberId) ?? null }
        : null,
      receivedCount: row.receivedCount,
      createdCount: row.createdCount,
      updatedCount: row.updatedCount,
      rejectedCount: row.rejectedCount,
      conversions: Object.entries(row.conversions).map(([field, count]) => ({ field, count })),
      rejections: row.rejections,
      failureReason: row.failureReason,
      hasRejectedFile: row.rejectedFileKey !== null,
      previousRecordCount: row.previousRecordCount,
      createdAt: row.createdAt,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
    };
  },
};
