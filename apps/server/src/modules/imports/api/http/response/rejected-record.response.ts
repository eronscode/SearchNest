import type { RejectedFileResponse, RejectedRecordListResponse } from '@searchnest/contracts';
import type { RejectedFileResult } from '@/modules/imports/application/query/get-rejected-file/get-rejected-file.result.js';
import type { RejectedRecordPageResult } from '@/modules/imports/application/query/list-rejected-records/list-rejected-records.result.js';

export const RejectedRecordResponseMapper = {
  toPageResponse(page: RejectedRecordPageResult): RejectedRecordListResponse {
    return {
      rejectedRecords: page.rejectedRecords.map(
        ({ rowNumber, recordId, field, value, reason }) => ({
          rowNumber,
          recordId,
          field,
          value,
          reason,
        }),
      ),
      page: page.page,
      pageSize: page.pageSize,
      previewCount: page.previewCount,
      totalCount: page.totalCount,
    };
  },

  toFileResponse(file: RejectedFileResult): RejectedFileResponse {
    return { url: file.url, expiresAt: file.expiresAt.toISOString() };
  },
};
