import type { FieldType } from '@searchnest/fields';
import type { FieldEntity } from '@/modules/indexes/infrastructure/database/entity/field.entity.js';
import type { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';

export type FieldResult = { name: string; type: FieldType; isPrimaryKey: boolean };

export type IndexResult = {
  id: string;
  workspaceId: string;
  name: string;
  status: 'setting_up' | 'ready';
  recordCount: number;
  recordsUpdatedAt: Date | null;
  createdAt: Date;
  fields: FieldResult[];
  fieldsVersion: number;
  deletedFieldNames: string[];
};

export const IndexResultMapper = {
  fromRows(row: IndexEntity, fields: readonly FieldEntity[], recordCount: number): IndexResult {
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      name: row.name,
      status: row.status as IndexResult['status'],
      recordCount,
      recordsUpdatedAt: row.recordsUpdatedAt,
      createdAt: row.createdAt,
      fields: fields
        .filter((field) => field.deletedAt === null)
        .sort((a, b) => a.position - b.position)
        .map((field) => ({
          name: field.name,
          type: field.type as FieldType,
          isPrimaryKey: field.isPrimaryKey,
        })),
      fieldsVersion: row.fieldsVersion,
      deletedFieldNames: fields
        .filter((field) => field.deletedAt !== null)
        .map((field) => field.name),
    };
  },
};
