import { Inject, Injectable } from '@nestjs/common';
import { newId } from '@/shared/ids.js';
import type { Queue } from '@/platform/queues/queue.js';
import type { EmailMessage } from './email-message.js';

export const EMAILS_QUEUE = Symbol('EMAILS_QUEUE');

@Injectable()
export class EmailQueue {
  constructor(@Inject(EMAILS_QUEUE) private readonly queue: Queue) {}

  async enqueue(email: Omit<EmailMessage, 'id'>): Promise<void> {
    const message: EmailMessage = { id: newId(), ...email };
    await this.queue.send(JSON.stringify(message));
  }
}
