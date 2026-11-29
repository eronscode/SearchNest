import { fieldNameProblem, ID_FIELD_TYPES, MAX_FIELDS } from '@searchnest/fields';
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
      if (field.isId && !ID_FIELD_TYPES.includes(field.type)) {
        problems.push({
          pointer: `#/fields/${index}/type`,
          detail: 'The ID field must be text or a number',
        });
      }
    });

    const idFields = fields.filter((field) => field.isId).length;
    if (fields.length > 0 && idFields !== 1) {
      problems.push({ pointer: '#/fields', detail: 'Choose exactly one ID field' });
    }
    return problems;
  }
}
