import type { EmailMessage } from '../email-message.js';

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}
