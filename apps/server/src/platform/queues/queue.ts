export type ReceivedMessage = { body: string; receipt: string; receiveCount: number };

export type SendOptions = { groupId?: string; deduplicationId?: string };

export type ReceiveOptions = {
  maxMessages: number;
  waitSeconds: number;
  visibilitySeconds?: number;
  signal?: AbortSignal;
};

export interface Queue {
  send(body: string, options?: SendOptions): Promise<void>;
  receive(options: ReceiveOptions): Promise<ReceivedMessage[]>;
  delete(receipt: string): Promise<void>;
  extendVisibility(receipt: string, seconds: number): Promise<void>;
}

export function unavailableQueue(reason: string): Queue {
  const fail = () => Promise.reject(new Error(reason));
  return { send: fail, receive: fail, delete: fail, extendVisibility: fail };
}
