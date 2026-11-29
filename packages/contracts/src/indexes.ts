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
  isId: z.boolean().default(false),
});
export type FieldDefinition = z.infer<typeof FieldDefinition>;

export const ConfirmFieldsRequest = z.object({
  fields: z.array(FieldDefinition).min(1).max(MAX_FIELDS),
});
export type ConfirmFieldsRequest = z.infer<typeof ConfirmFieldsRequest>;

export type IndexStatus = 'setting_up' | 'ready';

export type FieldResponse = { name: string; type: (typeof FIELD_TYPES)[number]; isId: boolean };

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
