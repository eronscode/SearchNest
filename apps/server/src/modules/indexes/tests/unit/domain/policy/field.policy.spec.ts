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

  describe('adding fields', () => {
    const existing = [
      { name: 'id', type: 'text' as const, isPrimaryKey: true },
      { name: 'price', type: 'number' as const, isPrimaryKey: false },
    ];

    it('accepts new fields and skips the ones the index has, whatever their case', () => {
      expect(
        FieldPolicy.additionProblems(existing, [
          { name: 'PRICE', type: 'number', isPrimaryKey: false },
          { name: 'ID', type: 'text', isPrimaryKey: true },
          { name: 'colour', type: 'category', isPrimaryKey: false },
        ]),
      ).toEqual([]);
    });

    it('refuses a new ID field', () => {
      expect(
        FieldPolicy.additionProblems(existing, [
          { name: 'sku', type: 'text', isPrimaryKey: true },
          { name: 'price', type: 'number', isPrimaryKey: true },
        ]),
      ).toEqual([
        {
          pointer: '#/fields/0/isPrimaryKey',
          detail: 'The primary key is already chosen and cannot change',
        },
        {
          pointer: '#/fields/1/isPrimaryKey',
          detail: 'The primary key is already chosen and cannot change',
        },
      ]);
    });

    it('refuses the same new name twice and bad names', () => {
      expect(
        FieldPolicy.additionProblems(existing, [
          { name: 'colour', type: 'text', isPrimaryKey: false },
          { name: 'Colour', type: 'text', isPrimaryKey: false },
          { name: '_hidden', type: 'text', isPrimaryKey: false },
        ]).map((problem) => problem.pointer),
      ).toEqual(['#/fields/1/name', '#/fields/2/name']);
    });

    it('counts the fields the index already has toward the limit', () => {
      const many = Array.from({ length: 199 }, (_, number) => ({
        name: `field_${number}`,
        type: 'text' as const,
        isPrimaryKey: false,
      }));
      expect(FieldPolicy.additionProblems(existing, many)).toEqual([
        { pointer: '#/fields', detail: 'Use at most 200 fields' },
      ]);
    });
  });

  describe('changing fields', () => {
    const existing = [
      { name: 'id', type: 'text' as const, isPrimaryKey: true },
      { name: 'price', type: 'text' as const, isPrimaryKey: false },
    ];

    it('accepts the same primary key in any case', () => {
      expect(
        FieldPolicy.changeProblems(existing, [
          { name: 'ID', type: 'text', isPrimaryKey: true },
          { name: 'price', type: 'number', isPrimaryKey: false },
        ]),
      ).toEqual([]);
    });

    it('refuses another primary key, or the same one with another type', () => {
      const moved = [
        { name: 'id', type: 'text' as const, isPrimaryKey: false },
        { name: 'price', type: 'text' as const, isPrimaryKey: true },
      ];
      expect(FieldPolicy.changeProblems(existing, moved)).toContainEqual({
        pointer: '#/fields/1/isPrimaryKey',
        detail: 'The primary key cannot change',
      });
      expect(
        FieldPolicy.changeProblems(existing, [{ name: 'id', type: 'number', isPrimaryKey: true }]),
      ).toContainEqual({
        pointer: '#/fields/0/isPrimaryKey',
        detail: 'The primary key cannot change',
      });
    });

    it('refuses a missing or second primary key, bad names and duplicates', () => {
      const pointers = (fields: Parameters<typeof FieldPolicy.changeProblems>[1]) =>
        FieldPolicy.changeProblems(existing, fields).map((problem) => problem.pointer);

      expect(pointers([{ name: 'price', type: 'text', isPrimaryKey: false }])).toContain(
        '#/fields',
      );
      expect(pointers([...existing, { name: 'sku', type: 'text', isPrimaryKey: true }])).toContain(
        '#/fields',
      );
      expect(pointers([...existing, { name: '_x', type: 'text', isPrimaryKey: false }])).toContain(
        '#/fields/2/name',
      );
      expect(
        pointers([...existing, { name: 'Price', type: 'text', isPrimaryKey: false }]),
      ).toContain('#/fields/2/name');
    });
  });
});
