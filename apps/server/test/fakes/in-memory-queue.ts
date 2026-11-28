import type { Queue, ReceivedMessage } from '@/platform/queues/queue.js';

export class InMemoryQueue implements Queue {
  private readonly messages = new Map<string, string>();
  private nextReceipt = 0;

  async send(body: string): Promise<void> {
    this.messages.set(String(this.nextReceipt++), body);
  }

  async receive(options: { maxMessages: number }): Promise<ReceivedMessage[]> {
    return [...this.messages]
      .slice(0, options.maxMessages)
      .map(([receipt, body]) => ({ body, receipt }));
  }

  async delete(receipt: string): Promise<void> {
    this.messages.delete(receipt);
  }

  bodies(): string[] {
    return [...this.messages.values()];
  }

  clear(): void {
    this.messages.clear();
  }
}
