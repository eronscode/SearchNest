import { describe, expect, it } from 'vitest';
import { convertValue } from '../src/convert-value.js';
import { detectFields, FieldDetector, suggestFieldType } from '../src/detect-fields.js';
import { FIELD_TYPES, MAX_FIELDS } from '../src/field-types.js';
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

describe('FieldDetector', () => {
  it('reads records one at a time and reports the same fields as detectFields', () => {
    const detector = new FieldDetector();
    for (const car of cars) detector.add(car);
    expect(detector.rowCount).toBe(4);
    expect(detector.result()).toEqual(detectFields(cars));
  });

  it('counts the values that would not convert to every type', () => {
    const detector = new FieldDetector();
    for (const price of ['12', '13', 'call us']) detector.add({ price });
    const [price] = detector.result();
    expect(price!.invalidCounts).toMatchObject({ number: 1, text: 0, boolean: 3 });
  });

  it('is not unique when a value repeats or a row leaves it out', () => {
    const detector = new FieldDetector();
    detector.add({ id: 'a' });
    detector.add({ id: 'b', sku: 'x' });
    detector.add({ id: 'a', sku: 'y' });
    const fields = Object.fromEntries(detector.result().map((field) => [field.name, field]));
    expect(fields.id!.unique).toBe(false);
    expect(fields.sku).toMatchObject({ unique: false, emptyCount: 1 });
  });

  it('lists the names it leaves out', () => {
    const detector = new FieldDetector();
    detector.add({ _id: 1, 'a.b': 2, ok: 3 });
    expect(detector.ignoredNames).toEqual(['_id', 'a.b']);
  });

  it('keeps a short text field as text in a file with one row', () => {
    expect(detectFields([{ id: 'car-1', title: 'Golf' }]).map((field) => field.type)).toEqual([
      'text',
      'text',
    ]);
  });

  it('suggests a type when exactly 9 of 10 values match it', () => {
    expect(suggestFieldType(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'many'])).toBe('number');
    expect(suggestFieldType(['1', '2', '3', '4', '5', '6', '7', '8', 'a', 'b'])).not.toBe('number');
  });

  it('suggests yes or no for words in any case, with spaces, or mixed with 1 and 0', () => {
    expect(suggestFieldType([' Yes', 'NO ', 'true', 'False'])).toBe('boolean');
    expect(suggestFieldType(['yes', 'no', '1', '0', 1, 0])).toBe('boolean');
    expect(suggestFieldType(['1', '0', '1', '0'])).toBe('number');
  });

  it('suggests a category for lists and text for objects', () => {
    expect(suggestFieldType([['Navigation'], ['Tow bar', 'Navigation']])).toBe('category');
    expect(suggestFieldType([{ amount: 1 }, { amount: 2 }])).toBe('text');
  });

  it('treats 1 and "1" as the same value, and lists of empty values as empty', () => {
    const [id, tags] = detectFields([
      { id: 1, tags: [null, ''] },
      { id: '1', tags: ['a'] },
    ]);
    expect(id!.unique).toBe(false);
    expect(tags).toMatchObject({ filledCount: 1, emptyCount: 1 });
  });

  it('cannot use values longer than 512 bytes as the ID, and cuts long examples', () => {
    const long = 'x'.repeat(600);
    const [field] = detectFields([{ id: long }, { id: `${long}y` }]);
    expect(field!.unique).toBe(false);
    expect(field!.examples[0]!.length).toBeLessThanOrEqual(201);
  });

  it('stops adding fields after the limit and lists the rest as left out', () => {
    const detector = new FieldDetector();
    detector.add(
      Object.fromEntries(Array.from({ length: MAX_FIELDS + 2 }, (_, n) => [`f${n}`, n])),
    );
    expect(detector.result()).toHaveLength(MAX_FIELDS);
    expect(detector.ignoredNames).toEqual([`f${MAX_FIELDS}`, `f${MAX_FIELDS + 1}`]);
  });

  it('counts exactly the values the server would refuse for every type', () => {
    const values = ['12', 'call us', '2026-01-01', 'yes', 'https://x.example/a.png', ['a'], 7];
    const [field] = detectFields(values.map((value) => ({ value })));
    for (const type of FIELD_TYPES) {
      const refused = values.filter((value) => !convertValue(type, value).ok).length;
      expect(field!.invalidCounts[type]).toBe(refused);
    }
  });

  it('leaves out a name that differs from an earlier one only in case', () => {
    const detector = new FieldDetector();
    detector.add({ price: 1, Price: 2 });
    expect(detector.result().map((field) => field.name)).toEqual(['price']);
    expect(detector.ignoredNames).toEqual(['Price']);
  });

  it('keeps the values that do not fit each type, with their row numbers', () => {
    const [year] = detectFields([
      { year: 2015 },
      { year: '1899 or so' },
      { year: 2020 },
      { year: 'unknown' },
    ]);

    expect(year!.invalidValues.number).toEqual([
      { row: 2, value: '1899 or so' },
      { row: 4, value: 'unknown' },
    ]);
    expect(year!.invalidValues.text).toEqual([]);
  });

  it('keeps at most the first 1,000 bad values but counts all of them', () => {
    const records = Array.from({ length: 1200 }, (_, n) => ({ price: `call ${n}` }));
    const [price] = detectFields([{ price: 1 }, ...records]);

    expect(price!.invalidCounts.number).toBe(1200);
    expect(price!.invalidValues.number).toHaveLength(1000);
    expect(price!.invalidValues.number[0]).toEqual({ row: 2, value: 'call 0' });
  });

  it('says why a column cannot be the primary key', () => {
    const fields = detectFields([
      { sku: 'A', code: 'X', ref: 'R1' },
      { sku: 'B', code: '', ref: 'R2' },
      { sku: 'A', code: 'Z' },
    ]);
    const problem = (name: string) =>
      fields.find((field) => field.name === name)!.primaryKeyProblem;

    expect(problem('sku')).toEqual({ kind: 'duplicate', value: 'A', rows: [1, 3] });
    expect(problem('code')).toEqual({ kind: 'empty', count: 1 });
    expect(problem('ref')).toEqual({ kind: 'empty', count: 1 });
  });

  it('counts the rows before a column first appears as empty', () => {
    const [, late] = detectFields([{ a: 1 }, { a: 2 }, { a: 3, late: 'x' }]);

    expect(late!.primaryKeyProblem).toEqual({ kind: 'empty', count: 2 });
  });
});
