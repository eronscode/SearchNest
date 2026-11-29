import { describe, expect, it } from 'vitest';
import { Upload } from '@/modules/imports/domain/entity/upload.entity.js';
import {
  InvalidUploadError,
  UploadAlreadyUsedError,
} from '@/modules/imports/domain/error/imports.errors.js';

const issue = (fileName: string, sizeBytes = 100) =>
  Upload.issue({
    workspaceId: 'workspace-1',
    indexId: 'index-1',
    fileName,
    sizeBytes,
    createdByMemberId: 'member-1',
    maxBytes: 1000,
    now: new Date('2026-11-29T10:00:00Z'),
  });

describe('Upload', () => {
  it('stores the file under its workspace and index, with a 15 minute link', () => {
    const upload = issue('Cars.CSV');
    expect(upload.format.name).toBe('csv');
    expect(upload.format.contentType).toBe('text/csv');
    expect(upload.storageKey).toBe(`uploads/workspace-1/index-1/${upload.id}.csv`);
    expect(upload.expiresAt).toEqual(new Date('2026-11-29T10:15:00Z'));
  });

  it('refuses other file types and files over the limit', () => {
    expect(() => issue('cars.xlsx')).toThrow(InvalidUploadError);
    expect(() => issue('cars.json', 2000)).toThrow(InvalidUploadError);
  });

  it('can be used for one import only', () => {
    const upload = issue('cars.json');
    upload.use(new Date());
    expect(() => upload.use(new Date())).toThrow(UploadAlreadyUsedError);
  });
});
