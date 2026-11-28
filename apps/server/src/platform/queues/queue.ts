export type ReceivedMessage = { body: string; receipt: string };

export interface Queue {
  send(body: string): Promise<void>;
  receive(options: { maxMessages: number; waitSeconds: number }): Promise<ReceivedMessage[]>;
  delete(receipt: string): Promise<void>;
}
