import { type FieldChange, FieldDefinitions } from './indexes.js';
import { z } from 'zod';

export const UPLOAD_FILE_EXTENSIONS = ['.csv', '.json'] as const;

export const CreateUploadRequest = z.object({
  fileName: z.string().trim().min(1).max(255),
  sizeBytes: z.number().int().positive(),
});
export type CreateUploadRequest = z.infer<typeof CreateUploadRequest>;

export type UploadResponse = {
  uploadId: string;
  url: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresAt: string;
};

export const StartImportRequest = z.object({
  uploadId: z.uuid(),
  replace: z.boolean().default(false),
  fields: FieldDefinitions.optional(),
});
export type StartImportRequest = z.infer<typeof StartImportRequest>;

export type ImportStatus = 'queued' | 'processing' | 'succeeded' | 'failed';

export type ImportKind =
  'import' | 'delete_records' | 'start_over' | 'delete_index' | 'change_fields';

export type ImportResponse = {
  id: string;
  indexId: string;
  kind: ImportKind;
  source: 'file' | 'api' | null;
  replace: boolean;
  status: ImportStatus;
  fileName: string | null;
  sizeBytes: number | null;
  progress: number;
  createdBy: { id: string; name: string | null } | null;
  receivedCount: number;
  createdCount: number;
  updatedCount: number;
  rejectedCount: number;
  conversions: { field: string; count: number }[];
  rejections: { field: string | null; reason: string; count: number }[];
  failureReason: string | null;
  hasRejectedFile: boolean;
  previousRecordCount: number | null;
  fieldChanges: FieldChange[];
  clearedValues: { field: string; count: number }[];
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
};

export type ImportListResponse = { imports: ImportResponse[] };

export type ChangeFieldsResponse = ImportResponse | { changed: false };

export const RejectedRecordsRequest = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
export type RejectedRecordsRequest = z.infer<typeof RejectedRecordsRequest>;

export type RejectedRecordResponse = {
  rowNumber: number | null;
  recordId: string | null;
  field: string | null;
  value: string | null;
  reason: string;
};

export type RejectedRecordListResponse = {
  rejectedRecords: RejectedRecordResponse[];
  page: number;
  pageSize: number;
  previewCount: number;
  totalCount: number;
};

export type RejectedFileResponse = { url: string; expiresAt: string };
