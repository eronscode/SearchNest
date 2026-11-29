import {
  UnknownField,
  type UnknownFieldStatus,
} from '@/modules/indexes/domain/entity/unknown-field.entity.js';
import type { UnknownFieldEntity } from '@/modules/indexes/infrastructure/database/entity/unknown-field.entity.js';

export const UnknownFieldMapper = {
  toDomain(row: UnknownFieldEntity): UnknownField {
    return UnknownField.restore({
      id: row.id,
      indexId: row.indexId,
      name: row.name,
      recordCount: row.recordCount,
      examples: row.examples,
      firstImportId: row.firstImportId,
      status: row.status as UnknownFieldStatus,
    });
  },

  toPersistence(field: UnknownField): Partial<UnknownFieldEntity> {
    return {
      id: field.id,
      indexId: field.indexId,
      name: field.name,
      recordCount: field.recordCount,
      examples: [...field.examples],
      firstImportId: field.firstImportId,
      status: field.status,
    };
  },
};
