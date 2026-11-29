import { describe, expect, it } from 'vitest';
import { UnknownField } from '@/modules/indexes/domain/entity/unknown-field.entity.js';

describe('UnknownField', () => {
  it('counts records and keeps up to five different examples', () => {
    const field = UnknownField.discover({
      indexId: 'index-1',
      name: 'farbe',
      importId: 'import-1',
    });
    field.seen(3, ['rot', 'blau', 'rot']);
    field.seen(10, ['schwarz', 'weiss', 'gelb', 'grün']);

    expect(field.recordCount).toBe(13);
    expect(field.examples).toEqual(['rot', 'blau', 'schwarz', 'weiss', 'gelb']);
    expect(field.status).toBe('open');
  });
});
