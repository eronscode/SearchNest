import type { FieldType } from '@searchnest/fields';
import { Field } from '@/modules/indexes/domain/entity/field.entity.js';
import { Index, type IndexStatus } from '@/modules/indexes/domain/entity/index.entity.js';
import type { FieldEntity } from '@/modules/indexes/infrastructure/database/entity/field.entity.js';
import type { IndexEntity } from '@/modules/indexes/infrastructure/database/entity/index.entity.js';

export const IndexMapper = {
  toDomain(row: IndexEntity, fields: readonly FieldEntity[]): Index {
    return Index.restore({
      id: row.id,
      workspaceId: row.workspaceId,
      name: row.name,
      status: row.status as IndexStatus,
      searchIndexName: row.searchIndexName,
      fieldsVersion: row.fieldsVersion,
      createdByMemberId: row.createdByMemberId,
      recordsUpdatedAt: row.recordsUpdatedAt,
      deletedAt: row.deletedAt,
      fields: [...fields]
        .sort((a, b) => a.position - b.position)
        .map((field) =>
          Field.restore({
            id: field.id,
            name: field.name,
            type: field.type as FieldType,
            isPrimaryKey: field.isPrimaryKey,
            position: field.position,
            deletedAt: field.deletedAt,
          }),
        ),
    });
  },

  toPersistence(index: Index): Partial<IndexEntity> {
    return {
      id: index.id,
      workspaceId: index.workspaceId,
      name: index.name,
      status: index.status,
      searchIndexName: index.searchIndexName,
      fieldsVersion: index.fieldsVersion,
      createdByMemberId: index.createdByMemberId,
      recordsUpdatedAt: index.recordsUpdatedAt,
      deletedAt: index.deletedAt,
    };
  },

  fieldsToPersistence(index: Index): Partial<FieldEntity>[] {
    return index.allFields.map((field) => ({
      id: field.id,
      indexId: index.id,
      name: field.name,
      type: field.type,
      isPrimaryKey: field.isPrimaryKey,
      position: field.position,
      deletedAt: field.deletedAt,
    }));
  },
};
