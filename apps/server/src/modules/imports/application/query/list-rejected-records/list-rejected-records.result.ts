export type RejectedRecordResult = {
  rowNumber: number | null;
  recordId: string | null;
  field: string | null;
  value: string | null;
  reason: string;
};

export type RejectedRecordPageResult = {
  rejectedRecords: RejectedRecordResult[];
  page: number;
  pageSize: number;
  previewCount: number;
  totalCount: number;
};
