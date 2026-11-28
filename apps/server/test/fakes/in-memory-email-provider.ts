import type { EmailMessage } from '@/platform/email/email-message.js';
import type { EmailProvider } from '@/platform/email/providers/email-provider.js';

export class InMemoryEmailProvider implements EmailProvider {
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
  }
}
