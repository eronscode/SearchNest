import { describe, expect, it } from 'vitest';
import { EmailAddress } from '@/modules/accounts/domain/value-object/email-address.value-object.js';

describe('EmailAddress', () => {
  it('is stored trimmed and in lowercase', () => {
    expect(EmailAddress.from('  Owner@Example.COM ').value).toBe('owner@example.com');
  });
});
