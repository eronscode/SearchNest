import { describe, expect, it } from 'vitest';
import { readWriteMessage } from '@/modules/imports/domain/message/write-message.js';

describe('readWriteMessage', () => {
  it('reads an import message', () => {
    expect(readWriteMessage('{"type":"import","importId":"import-1"}')).toEqual({
      type: 'import',
      importId: 'import-1',
    });
  });

  it('returns nothing for text that is not a writes message', () => {
    for (const body of ['not json', 'null', '[]', '{"type":"import"}', '{"type":"delete"}']) {
      expect(readWriteMessage(body)).toBeUndefined();
    }
  });
});
