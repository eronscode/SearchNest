import type { ImportListResponse, ImportResponse } from '@searchnest/contracts';
import type { ImportResult } from '@/modules/imports/application/query/get-import/get-import.result.js';

export const ImportResponseMapper = {
  toResponse(item: ImportResult): ImportResponse {
    return {
      id: item.id,
      indexId: item.indexId,
      kind: item.kind,
      source: item.source,
      replace: item.replace,
      status: item.status,
      fileName: item.fileName,
      sizeBytes: item.sizeBytes,
      progress: item.progress,
      createdByMemberId: item.createdByMemberId,
      receivedCount: item.receivedCount,
      createdCount: item.createdCount,
      updatedCount: item.updatedCount,
      rejectedCount: item.rejectedCount,
      conversions: item.conversions,
      rejections: item.rejections,
      failureReason: item.failureReason,
      hasRejectedFile: item.hasRejectedFile,
      previousRecordCount: item.previousRecordCount,
      createdAt: item.createdAt.toISOString(),
      startedAt: item.startedAt?.toISOString() ?? null,
      finishedAt: item.finishedAt?.toISOString() ?? null,
    };
  },

  toListResponse(items: readonly ImportResult[]): ImportListResponse {
    return { imports: items.map(ImportResponseMapper.toResponse) };
  },
};
