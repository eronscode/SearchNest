import type { QueryDeepPartialEntity } from 'typeorm';
import type { RejectedRecord } from '@/modules/imports/domain/entity/rejected-record.entity.js';
import type { RejectedRecordEntity } from '@/modules/imports/infrastructure/database/entity/rejected-record.entity.js';

export const RejectedRecordMapper = {
  toPersistence(record: RejectedRecord): QueryDeepPartialEntity<RejectedRecordEntity> {
    return {
      id: record.id,
      importId: record.importId,
      rowNumber: record.rowNumber,
      recordId: record.recordId,
      field: record.field,
      value: record.value,
      reason: record.reason,
      record: { ...record.record } as QueryDeepPartialEntity<Record<string, unknown>>,
    };
  },
};
