import type { WriteMessage } from '@/modules/imports/domain/message/write-message.js';

export type OutboxMessageProps = {
  messageGroupId: string;
  deduplicationId: string;
  body: WriteMessage;
};

export class OutboxMessage {
  private constructor(private readonly props: OutboxMessageProps) {}

  static importQueued(indexId: string, importId: string): OutboxMessage {
    return new OutboxMessage({
      messageGroupId: indexId,
      deduplicationId: importId,
      body: { type: 'import', importId },
    });
  }

  get messageGroupId(): string {
    return this.props.messageGroupId;
  }

  get deduplicationId(): string {
    return this.props.deduplicationId;
  }

  get body(): WriteMessage {
    return this.props.body;
  }
}
