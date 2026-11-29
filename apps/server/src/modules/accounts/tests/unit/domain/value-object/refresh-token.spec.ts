import { describe, expect, it } from 'vitest';
import { RefreshToken } from '@/modules/accounts/domain/value-object/refresh-token.value-object.js';

const sessionId = '0b9f7c8e-2d4a-4c1b-9e3f-5a6b7c8d9e0f';

describe('RefreshToken', () => {
  it('round-trips a session id and secret', () => {
    expect(RefreshToken.parse(RefreshToken.of(sessionId, 'abc').toString())).toEqual(
      RefreshToken.of(sessionId, 'abc'),
    );
  });

  it.each([undefined, '', 'abc', `${sessionId}.`, 'not-a-uuid.secret', `${sessionId}.a.b`])(
    'rejects %s',
    (value) => {
      expect(RefreshToken.parse(value)).toBeUndefined();
    },
  );
});
