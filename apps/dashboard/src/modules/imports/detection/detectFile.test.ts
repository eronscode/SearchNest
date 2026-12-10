// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { detectFile } from './detectFile';
import { DetectionError } from './types';

const csv = (text: string) => new Blob([text], { type: 'text/csv' });

describe('detectFile', () => {
  it('detects the fields of a CSV file and counts its rows', async () => {
    const detection = await detectFile(
      csv('﻿id,price,automatic\ncar-1,12500,yes\ncar-2,9900,no\ncar-3,"1,2",no,extra\n'),
      'csv',
    );

    expect(detection.fields.map(({ name, type }) => [name, type])).toEqual([
      ['id', 'text'],
      ['price', 'number'],
      ['automatic', 'boolean'],
    ]);
    expect(detection).toMatchObject({ rowCount: 3, rejectedRowCount: 1, ignoredNames: [] });
    expect(detection.fields[0]?.unique).toBe(true);
  });

  it('reads a JSON array in pieces and counts items that are not records', async () => {
    const records = Array.from({ length: 500 }, (_, position) => ({ id: `car-${position}` }));
    const detection = await detectFile(
      new Blob([JSON.stringify([...records, 'not a record'])]),
      'json',
    );

    expect(detection).toMatchObject({ rowCount: 501, rejectedRowCount: 1 });
    expect(detection.fields).toEqual([expect.objectContaining({ name: 'id', unique: true })]);
  });

  it('reports the progress of the file read', async () => {
    const shares: number[] = [];
    await detectFile(csv('id\na\n'), 'csv', (share) => shares.push(share));
    expect(shares.at(-1)).toBe(1);
  });

  it.each([
    ['', 'csv', 'empty'],
    ['id,id\n1,2\n', 'csv', 'duplicate-column'],
    ['id,Price,price\n1,2,3\n', 'csv', 'duplicate-column'],
    ['{"id": 1}', 'json', 'not-array'],
    ['[{"id": 1},', 'json', 'invalid-json'],
    ['   ', 'json', 'empty'],
    ['[1, 2]', 'json', 'no-fields'],
  ] as const)('refuses %j as %s with %s', async (text, format, code) => {
    const failure = detectFile(new Blob([text]), format);
    await expect(failure).rejects.toBeInstanceOf(DetectionError);
    await expect(failure).rejects.toMatchObject({ code });
  });
});
