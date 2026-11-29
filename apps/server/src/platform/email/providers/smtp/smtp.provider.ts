import type { Mail } from 'nodemailer';
import type { EmailMessage } from '@/platform/email/email-message.js';
import type { EmailProvider } from '@/platform/email/providers/email-provider.js';

export class SmtpEmailProvider implements EmailProvider {
  constructor(
    private readonly transport: Pick<Mail, 'sendMail'>,
    private readonly from: string,
  ) {}

  async send(message: EmailMessage): Promise<void> {
    await this.transport.sendMail({
      from: this.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
  }
}
