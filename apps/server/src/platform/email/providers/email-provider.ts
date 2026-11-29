import type { EmailMessage } from '@/platform/email/email-message.js';

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}
