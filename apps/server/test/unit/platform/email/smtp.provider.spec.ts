import { createTransport } from 'nodemailer';
import { describe, expect, it, vi } from 'vitest';
import { SmtpEmailProvider } from '@/platform/email/providers/smtp/smtp.provider.js';

describe('SmtpEmailProvider', () => {
  it('sends the rendered email from the configured address', async () => {
    const transport = createTransport({ jsonTransport: true });
    const sendMail = vi.spyOn(transport, 'sendMail');
    const provider = new SmtpEmailProvider(transport, 'SearchNest <noreply@searchnest.dev>');

    await provider.send({
      id: 'email-1',
      to: 'owner@example.com',
      subject: 'Verify your email',
      html: '<p>Verify</p>',
      text: 'Verify',
    });

    expect(sendMail).toHaveBeenCalledWith({
      from: 'SearchNest <noreply@searchnest.dev>',
      to: 'owner@example.com',
      subject: 'Verify your email',
      html: '<p>Verify</p>',
      text: 'Verify',
    });
  });
});
