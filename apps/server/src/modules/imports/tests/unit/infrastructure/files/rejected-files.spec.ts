import { describe, expect, it } from 'vitest';
import { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';
import { RejectedFiles } from '@/modules/imports/infrastructure/files/rejected-files.js';
import { InMemoryStorage } from '@test/fakes/in-memory-storage.js';

describe('RejectedFiles', () => {
  it('writes CSV rows in the original columns, with the row and the reason', async () => {
    const storage = new InMemoryStorage();
    const file = new RejectedFiles(storage).open('rejected/a.csv', UploadFormat.restore('csv'), [
      'id',
      'note',
    ]);
    await file.add({ rowNumber: 2, reason: 'Is not a number', raw: { id: '1', note: 'a "b", c' } });
    await file.close();

    expect(storage.text('rejected/a.csv')).toBe(
      'id,note,_row,_reason\n1,"a ""b"", c",2,Is not a number\n',
    );
  });

  it('writes JSON records with the row and the reason added', async () => {
    const storage = new InMemoryStorage();
    const file = new RejectedFiles(storage).open(
      'rejected/a.json',
      UploadFormat.restore('json'),
      [],
    );
    await file.add({ rowNumber: 1, reason: 'Has no primary key', raw: { name: 'Golf' } });
    await file.add({ rowNumber: 3, reason: 'Has no primary key', raw: { name: 'Polo' } });
    await file.close();

    expect(JSON.parse(storage.text('rejected/a.json')!)).toEqual([
      { name: 'Golf', _row: 1, _reason: 'Has no primary key' },
      { name: 'Polo', _row: 3, _reason: 'Has no primary key' },
    ]);
  });
});

describe('RejectedFiles.downloadName', () => {
  it('names the download after the uploaded file', () => {
    const files = new RejectedFiles(new InMemoryStorage());
    expect(files.downloadName('cars.csv', 'rejected/w/i/import.csv')).toBe('cars-rejected.csv');
    expect(files.downloadName(null, 'rejected/w/i/import.json')).toBe('import-rejected.json');
  });
});
