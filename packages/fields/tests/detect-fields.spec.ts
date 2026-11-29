import { describe, expect, it } from 'vitest';
import { detectFields, suggestFieldType } from '../src/detect-fields.js';
import { fieldNameProblem } from '../src/field-name.js';

const cars = [
  {
    id: 'car-1',
    make: 'Volkswagen',
    price: '12500',
    automatic: 'yes',
    listed: '2026-11-01',
    photo: 'https://cdn.example/1.jpg',
    url: 'https://bobs-cars.example/1',
  },
  {
    id: 'car-2',
    make: 'Volkswagen',
    price: '9900',
    automatic: 'no',
    listed: '2026-11-02',
    photo: 'https://cdn.example/2.jpg',
    url: 'https://bobs-cars.example/2',
  },
  {
    id: 'car-3',
    make: 'Toyota',
    price: '',
    automatic: 'no',
    listed: '2026-11-03',
    photo: 'https://cdn.example/3.png',
    url: 'https://bobs-cars.example/3',
  },
  {
    id: 'car-4',
    make: 'Toyota',
    price: '14000',
    automatic: 'yes',
    listed: '2026-11-04',
    photo: 'https://cdn.example/4.webp',
    url: 'https://bobs-cars.example/4',
  },
];

describe('detectFields', () => {
  it('suggests a type for every field in the order they appear', () => {
    expect(detectFields(cars).map(({ name, type }) => [name, type])).toEqual([
      ['id', 'text'],
      ['make', 'category'],
      ['price', 'number'],
      ['automatic', 'boolean'],
      ['listed', 'date'],
      ['photo', 'image_link'],
      ['url', 'link'],
    ]);
  });

  it('marks fields whose values are all filled and different as unique', () => {
    const fields = Object.fromEntries(detectFields(cars).map((field) => [field.name, field]));
    expect(fields.id).toMatchObject({ unique: true, filledCount: 4, emptyCount: 0 });
    expect(fields.make).toMatchObject({ unique: false });
    expect(fields.price).toMatchObject({ unique: false, emptyCount: 1 });
    expect(fields.make!.examples).toEqual(['Volkswagen', 'Toyota']);
  });

  it('counts the values that will not convert to the suggested type', () => {
    const prices = Array.from({ length: 19 }, (_, index) => ({ price: String(index) }));
    const [price] = detectFields([...prices, { price: 'call us' }]);
    expect(price).toMatchObject({ type: 'number', invalidCount: 1 });
  });

  it('leaves out names that cannot be field names', () => {
    expect(detectFields([{ _id: 1, 'a.b': 2, ok: 3 }]).map((field) => field.name)).toEqual(['ok']);
  });
});

describe('suggestFieldType', () => {
  it('falls back to text for values with little repetition', () => {
    expect(suggestFieldType(['A red car', 'A blue van', 'A green bike'])).toBe('text');
    expect(suggestFieldType([])).toBe('text');
  });

  it('does not treat 1 and 0 alone as yes or no', () => {
    expect(suggestFieldType(['1', '0', '1'])).toBe('number');
  });
});

describe('fieldNameProblem', () => {
  it('explains why a name cannot be used', () => {
    expect(fieldNameProblem('price')).toBeUndefined();
    expect(fieldNameProblem('_id')).toBe('A field name cannot start with _');
    expect(fieldNameProblem('a.b')).toBe('A field name cannot contain a dot');
    expect(fieldNameProblem(' ')).toBe('Enter a field name');
  });
});
