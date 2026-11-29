import { describe, expect, it } from 'vitest';
import { Field } from '@/modules/indexes/domain/entity/field.entity.js';
import { RecordConversionPolicy } from '@/modules/indexes/domain/policy/record-conversion.policy.js';

const fields = [
  Field.define({ name: 'id', type: 'text', isId: true }, 0),
  Field.define({ name: 'price', type: 'number', isId: false }, 1),
  Field.define({ name: 'automatic', type: 'boolean', isId: false }, 2),
];

describe('RecordConversionPolicy', () => {
  it('converts known fields, leaves out empty ones and keeps unknown fields', () => {
    expect(
      RecordConversionPolicy.convert(fields, {
        id: 42,
        price: '12500',
        automatic: '',
        farbe: 'rot',
        _ignored: 'x',
      }),
    ).toEqual({
      ok: true,
      id: '42',
      document: { id: '42', price: 12500, farbe: 'rot' },
      convertedFields: ['id', 'price'],
      unknownFields: { farbe: 'rot' },
    });
  });

  it('rejects a record without an ID', () => {
    expect(RecordConversionPolicy.convert(fields, { price: 1 })).toEqual({
      ok: false,
      recordId: null,
      rejection: { field: 'id', value: null, reason: 'Has no ID' },
    });
  });

  it('rejects a record with a value that does not convert, naming the field', () => {
    expect(RecordConversionPolicy.convert(fields, { id: 'car-1', automatic: 'maybe' })).toEqual({
      ok: false,
      recordId: 'car-1',
      rejection: { field: 'automatic', value: 'maybe', reason: 'Is not yes or no' },
    });
  });
});
