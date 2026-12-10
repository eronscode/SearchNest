import type { IndexListResponse, IndexResponse } from '@searchnest/contracts';
import type { IndexResult } from '@/modules/indexes/application/query/get-index/get-index.result.js';

export const IndexResponseMapper = {
  toResponse(index: IndexResult): IndexResponse {
    return {
      id: index.id,
      name: index.name,
      status: index.status,
      recordCount: index.recordCount,
      recordsUpdatedAt: index.recordsUpdatedAt?.toISOString() ?? null,
      createdAt: index.createdAt.toISOString(),
      fields: index.fields.map(({ name, type, isPrimaryKey }) => ({ name, type, isPrimaryKey })),
      fieldsVersion: index.fieldsVersion,
      deletedFieldNames: index.deletedFieldNames,
    };
  },

  toListResponse(indexes: readonly IndexResult[]): IndexListResponse {
    return { indexes: indexes.map(IndexResponseMapper.toResponse) };
  },
};
