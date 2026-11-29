import { describe, expect, it } from 'vitest';
import { convertValue } from '../src/convert-value.js';

describe('convertValue', () => {
  it('treats empty values as no value for every type', () => {
    for (const raw of [null, undefined, '', '  ', []]) {
      expect(convertValue('number', raw)).toEqual({ ok: true, value: null, converted: false });
    }
  });

  it('converts numeric text to numbers and rejects the rest', () => {
    expect(convertValue('number', 12500)).toEqual({ ok: true, value: 12500, converted: false });
    expect(convertValue('number', ' 12500.5 ')).toEqual({
      ok: true,
      value: 12500.5,
      converted: true,
    });
    expect(convertValue('number', '1e3')).toMatchObject({ ok: true, value: 1000 });
    expect(convertValue('number', '12,500')).toEqual({ ok: false, reason: 'Is not a number' });
    expect(convertValue('number', '12k')).toMatchObject({ ok: false });
    expect(convertValue('number', '0x10')).toMatchObject({ ok: false });
  });

  it('reads yes, no, true, false, 1 and 0 as yes or no', () => {
    expect(convertValue('boolean', true)).toEqual({ ok: true, value: true, converted: false });
    expect(convertValue('boolean', 'Yes')).toEqual({ ok: true, value: true, converted: true });
    expect(convertValue('boolean', 'FALSE')).toMatchObject({ ok: true, value: false });
    expect(convertValue('boolean', 0)).toMatchObject({ ok: true, value: false });
    expect(convertValue('boolean', '1')).toMatchObject({ ok: true, value: true });
    expect(convertValue('boolean', ' no ')).toMatchObject({ ok: true, value: false });
    expect(convertValue('boolean', 'maybe')).toEqual({ ok: false, reason: 'Is not yes or no' });
  });

  it('accepts ISO dates and rejects other formats and impossible dates', () => {
    expect(convertValue('date', '2026-11-29')).toMatchObject({ ok: true, value: '2026-11-29' });
    expect(convertValue('date', '2026-11-29T10:15:00Z')).toMatchObject({ ok: true });
    expect(convertValue('date', '29/11/2026')).toMatchObject({ ok: false });
    expect(convertValue('date', '2026-13-01')).toMatchObject({ ok: false });
    expect(convertValue('date', '2026-02-30')).toMatchObject({ ok: false });
  });

  it('keeps text, turns numbers into text and rejects objects', () => {
    expect(convertValue('text', 'Golf')).toEqual({ ok: true, value: 'Golf', converted: false });
    expect(convertValue('text', 42)).toEqual({ ok: true, value: '42', converted: true });
    expect(convertValue('text', { a: 1 })).toMatchObject({ ok: false });
  });

  it('allows lists of values for categories', () => {
    expect(convertValue('category', ['red', 'blue', ''])).toEqual({
      ok: true,
      value: ['red', 'blue'],
      converted: false,
    });
    expect(convertValue('category', [1, 2])).toEqual({
      ok: true,
      value: ['1', '2'],
      converted: true,
    });
    expect(convertValue('category', [{ a: 1 }])).toEqual({
      ok: false,
      reason: 'Is an object, or a list that contains lists or objects',
    });
  });

  it('accepts only http and https web addresses for links', () => {
    expect(convertValue('link', 'https://bobs-cars.example/golf')).toMatchObject({ ok: true });
    expect(convertValue('image_link', 'ftp://example.com/a.png')).toMatchObject({ ok: false });
    expect(convertValue('link', 'not a link')).toMatchObject({ ok: false });
  });
});
