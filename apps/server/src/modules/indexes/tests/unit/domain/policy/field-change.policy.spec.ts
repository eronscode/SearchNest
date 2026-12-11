import { describe, expect, it } from 'vitest';
import { FieldChangePolicy } from '@/modules/indexes/domain/policy/field-change.policy.js';

describe('FieldChangePolicy.rewrite', () => {
  const toNumber = [{ change: 'type', name: 'price', from: 'text', to: 'number' }] as const;

  it('converts a value to the new type', () => {
    expect(FieldChangePolicy.rewrite(toNumber, { id: 'car-1', price: '12500' })).toEqual({
      document: { id: 'car-1', price: 12500 },
      cleared: [],
    });
  });

  it('clears a value that does not fit the new type and keeps the rest of the record', () => {
    expect(FieldChangePolicy.rewrite(toNumber, { id: 'car-2', price: 'call us' })).toEqual({
      document: { id: 'car-2' },
      cleared: ['price'],
    });
  });

  it('leaves a record without the field as it is', () => {
    expect(FieldChangePolicy.rewrite(toNumber, { id: 'car-3' })).toEqual({
      document: { id: 'car-3' },
      cleared: [],
    });
  });
});

describe('FieldChangePolicy.rewrite with deletes', () => {
  it('removes the values of a deleted field', () => {
    expect(
      FieldChangePolicy.rewrite([{ change: 'delete', name: 'colour', type: 'category' }], {
        id: 'car-1',
        colour: 'Red',
      }),
    ).toEqual({ document: { id: 'car-1' }, cleared: [] });
  });
});
