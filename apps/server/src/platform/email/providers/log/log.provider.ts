import type { Logger } from '@nestjs/common';
import type { EmailMessage } from '../../email-message.js';
import type { EmailProvider } from '../email-provider.js';

export class LogEmailProvider implements EmailProvider {
  constructor(private readonly logger: Logger) {}

  async send(message: EmailMessage): Promise<void> {
    this.logger.log(`Email to ${message.to}: ${message.subject}\n${message.text}`);
  }
}
