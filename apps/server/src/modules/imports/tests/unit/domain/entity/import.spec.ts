import { describe, expect, it } from 'vitest';
import { Import } from '@/modules/imports/domain/entity/import.entity.js';
import { Upload } from '@/modules/imports/domain/entity/upload.entity.js';

const now = new Date('2026-11-29T10:00:00Z');

const newImport = () =>
  Import.fromUpload(
    Upload.issue({
      workspaceId: 'workspace-1',
      indexId: 'index-1',
      fileName: 'cars.csv',
      sizeBytes: 100,
      createdByMemberId: 'member-1',
      maxBytes: 1000,
      now,
    }),
    'member-1',
    now,
  );

const batch = (rejected: { field: string | null; reason: string }[]) => ({
  receivedCount: 3,
  createdCount: 1,
  updatedCount: 1,
  rejected,
  conversions: { price: 2 },
  bytesRead: 50,
});

describe('Import', () => {
  it('adds up batches and groups rejections by field and reason', () => {
    const item = newImport();
    item.start(now);
    item.recordBatch(batch([{ field: 'price', reason: 'Is not a number' }]));
    item.recordBatch(batch([{ field: 'price', reason: 'Is not a number' }]));

    expect(item.status).toBe('processing');
    expect([item.receivedCount, item.createdCount, item.updatedCount, item.rejectedCount]).toEqual([
      6, 2, 2, 2,
    ]);
    expect(item.conversions).toEqual({ price: 4 });
    expect(item.rejections).toEqual([{ field: 'price', reason: 'Is not a number', count: 2 }]);
  });

  it('starts over when processing restarts, and not at all once finished', () => {
    const item = newImport();
    item.start(now);
    item.recordBatch(batch([]));

    expect(item.start(now)).toBe(true);
    expect(item.receivedCount).toBe(0);

    item.succeed(now, null);
    expect(item.start(now)).toBe(false);
    expect(item.status).toBe('succeeded');
  });
});
