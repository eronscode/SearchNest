import type { FieldType } from '@searchnest/fields';
import type { Field } from '@/modules/indexes/domain/entity/field.entity.js';

const PROPERTY: Record<FieldType, Record<string, unknown>> = {
  text: { type: 'text', fields: { keyword: { type: 'keyword', ignore_above: 256 } } },
  category: { type: 'keyword' },
  number: { type: 'double' },
  boolean: { type: 'boolean' },
  date: { type: 'date', format: 'strict_date_optional_time' },
  link: { type: 'keyword', index: false },
  image_link: { type: 'keyword', index: false },
};

export function searchIndexMapping(fields: readonly Field[]): Record<string, unknown> {
  return {
    dynamic: false,
    properties: Object.fromEntries(fields.map((field) => [field.name, PROPERTY[field.type]])),
  };
}
