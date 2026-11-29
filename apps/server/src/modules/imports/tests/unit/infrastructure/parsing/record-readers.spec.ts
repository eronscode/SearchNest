import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';
import { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';
import type { ReadRow } from '@/modules/imports/infrastructure/parsing/record-reader.js';
import { RecordReaders } from '@/modules/imports/infrastructure/parsing/record-readers.js';

const readers = new RecordReaders();

async function readAll(content: string, format: 'csv' | 'json'): Promise<ReadRow[]> {
  const rows: ReadRow[] = [];
  for await (const row of readers
    .open(Readable.from([content]), UploadFormat.restore(format))
    .rows())
    rows.push(row);
  return rows;
}

describe('CSV reader', () => {
  it('reads rows by the header, with spreadsheet row numbers', async () => {
    expect(await readAll('﻿id,name\n1,"Golf, GTI"\n\n2,Polo\n', 'csv')).toEqual([
      { rowNumber: 2, record: { id: '1', name: 'Golf, GTI' } },
      { rowNumber: 4, record: { id: '2', name: 'Polo' } },
    ]);
  });

  it('flags rows with a different number of values', async () => {
    expect(await readAll('id,name\n1\n', 'csv')).toEqual([
      { rowNumber: 2, problem: 'Has 1 values, but the header has 2', raw: { id: '1', name: '' } },
    ]);
  });

  it('fails on an empty file or a repeated column', async () => {
    await expect(readAll('', 'csv')).rejects.toThrow(new ImportFailedError('The file is empty'));
    await expect(readAll('id,id\n1,2\n', 'csv')).rejects.toThrow(
      'The column "id" appears twice in the header row',
    );
  });
});

describe('JSON reader', () => {
  it('reads each object in the array and flags anything else', async () => {
    expect(await readAll('[{"id":1},[1,2]]', 'json')).toEqual([
      { rowNumber: 1, record: { id: 1 } },
      { rowNumber: 2, problem: 'Is not a record (an object with fields)', raw: { value: [1, 2] } },
    ]);
  });

  it('fails when the file is not a JSON array or breaks off', async () => {
    await expect(readAll('{"id":1}', 'json')).rejects.toThrow(
      'The file must be a JSON array of records',
    );
    await expect(readAll('\uFEFF  42', 'json')).rejects.toThrow(
      'The file must be a JSON array of records',
    );
    await expect(readAll('[{"id":1},{"id":', 'json')).rejects.toThrow('The file is not valid JSON');
  });
});
