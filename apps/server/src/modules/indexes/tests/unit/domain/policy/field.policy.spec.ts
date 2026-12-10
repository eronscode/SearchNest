import { describe, expect, it } from 'vitest';
import { FieldPolicy } from '@/modules/indexes/domain/policy/field.policy.js';

describe('FieldPolicy', () => {
  it('accepts one ID field of type text or number', () => {
    expect(
      FieldPolicy.problems([
        { name: 'sku', type: 'number', isPrimaryKey: true },
        { name: 'name', type: 'text', isPrimaryKey: false },
      ]),
    ).toEqual([]);
  });

  it('needs at least one field and exactly one ID field', () => {
    expect(FieldPolicy.problems([])).toEqual([
      { pointer: '#/fields', detail: 'Add at least one field' },
    ]);
    expect(
      FieldPolicy.problems([
        { name: 'a', type: 'text', isPrimaryKey: true },
        { name: 'b', type: 'text', isPrimaryKey: true },
      ]),
    ).toEqual([{ pointer: '#/fields', detail: 'Choose exactly one primary key' }]);
  });

  it('refuses an ID field that is not text or a number', () => {
    expect(FieldPolicy.problems([{ name: 'added', type: 'date', isPrimaryKey: true }])).toEqual([
      { pointer: '#/fields/0/type', detail: 'The primary key must be text or a number' },
    ]);
  });
});
