export const FIELD_TYPES = [
  'text',
  'category',
  'number',
  'boolean',
  'date',
  'link',
  'image_link',
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export const PRIMARY_KEY_TYPES: readonly FieldType[] = ['text', 'number'];

export const MAX_FIELDS = 200;
