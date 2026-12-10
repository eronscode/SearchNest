import { fieldNameProblem, PRIMARY_KEY_TYPES, MAX_FIELDS } from '@searchnest/fields';
import type { FieldError } from '@/shared/errors/app-error.js';
import type { FieldDefinition } from '@/modules/indexes/domain/entity/field.entity.js';

export class FieldPolicy {
  static problems(fields: readonly FieldDefinition[]): FieldError[] {
    const problems: FieldError[] = [];
    if (fields.length === 0)
      problems.push({ pointer: '#/fields', detail: 'Add at least one field' });
    if (fields.length > MAX_FIELDS) {
      problems.push({ pointer: '#/fields', detail: `Use at most ${MAX_FIELDS} fields` });
    }

    const seen = new Set<string>();
    fields.forEach((field, index) => {
      const nameProblem = fieldNameProblem(field.name);
      const key = field.name.toLowerCase();
      if (nameProblem) {
        problems.push({ pointer: `#/fields/${index}/name`, detail: nameProblem });
      } else if (seen.has(key)) {
        problems.push({ pointer: `#/fields/${index}/name`, detail: 'Another field has this name' });
      }
      seen.add(key);
      if (field.isPrimaryKey && !PRIMARY_KEY_TYPES.includes(field.type)) {
        problems.push({
          pointer: `#/fields/${index}/type`,
          detail: 'The primary key must be text or a number',
        });
      }
    });

    const primaryKeys = fields.filter((field) => field.isPrimaryKey).length;
    if (fields.length > 0 && primaryKeys !== 1) {
      problems.push({ pointer: '#/fields', detail: 'Choose exactly one primary key' });
    }
    return problems;
  }
}
