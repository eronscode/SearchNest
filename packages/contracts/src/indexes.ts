import { FIELD_NAME_MAX_LENGTH, FIELD_TYPES, MAX_FIELDS } from '@searchnest/fields';
import { z } from 'zod';

const indexName = z.string().trim().min(1).max(100);

export const CreateIndexRequest = z.object({ name: indexName });
export type CreateIndexRequest = z.infer<typeof CreateIndexRequest>;

export const UpdateIndexRequest = z.object({ name: indexName });
export type UpdateIndexRequest = z.infer<typeof UpdateIndexRequest>;

export const FieldDefinition = z.object({
  name: z.string().min(1).max(FIELD_NAME_MAX_LENGTH),
  type: z.enum(FIELD_TYPES),
  isPrimaryKey: z.boolean().default(false),
});
export type FieldDefinition = z.infer<typeof FieldDefinition>;

export const ConfirmFieldsRequest = z.object({
  fields: z.array(FieldDefinition).min(1).max(MAX_FIELDS),
});
export type ConfirmFieldsRequest = z.infer<typeof ConfirmFieldsRequest>;

export type IndexStatus = 'setting_up' | 'ready';

export type FieldResponse = {
  name: string;
  type: (typeof FIELD_TYPES)[number];
  isPrimaryKey: boolean;
};

export type IndexResponse = {
  id: string;
  name: string;
  status: IndexStatus;
  recordCount: number;
  recordsUpdatedAt: string | null;
  createdAt: string;
  fields: FieldResponse[];
};

export type IndexListResponse = { indexes: IndexResponse[] };

export const ListRecordsRequest = z.object({
  q: z.string().trim().max(200).optional(),
  after: z.string().max(2000).optional(),
});
export type ListRecordsRequest = z.infer<typeof ListRecordsRequest>;

export type RecordResponse = { id: string; values: Record<string, unknown> };

export type RecordListResponse = {
  records: RecordResponse[];
  total: number;
  next: string | null;
};
