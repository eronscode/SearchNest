import type {
  Queue,
  ReceivedMessage,
  ReceiveOptions,
  SendOptions,
} from '@/platform/queues/queue.js';

export type QueuedMessage = { body: string; options: SendOptions; receiveCount: number };

export class InMemoryQueue implements Queue {
  private readonly messages = new Map<string, QueuedMessage>();
  private nextReceipt = 0;

  async send(body: string, options: SendOptions = {}): Promise<void> {
    this.messages.set(String(this.nextReceipt++), { body, options, receiveCount: 0 });
  }

  async receive(options: ReceiveOptions): Promise<ReceivedMessage[]> {
    return [...this.messages].slice(0, options.maxMessages).map(([receipt, message]) => {
      message.receiveCount++;
      return { body: message.body, receipt, receiveCount: message.receiveCount };
    });
  }

  async delete(receipt: string): Promise<void> {
    this.messages.delete(receipt);
  }

  async extendVisibility(): Promise<void> {}

  bodies(): string[] {
    return [...this.messages.values()].map((message) => message.body);
  }

  sent(): QueuedMessage[] {
    return [...this.messages.values()];
  }

  clear(): void {
    this.messages.clear();
  }
}
