import type { RejectedRecord } from '@/modules/imports/domain/entity/rejected-record.entity.js';

export interface RejectedRecordRepository {
  add(records: readonly RejectedRecord[]): Promise<void>;
  deleteForImport(importId: string): Promise<void>;
}
