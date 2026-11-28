import { Injectable, Logger } from '@nestjs/common';
import { Transactions } from '@/platform/database/transactions.js';

export type DomainEvent<TName extends string = string, TPayload = unknown> = {
  name: TName;
  payload: TPayload;
};

type Handler<TEvent extends DomainEvent> = (event: TEvent) => Promise<void> | void;

@Injectable()
export class EventBus {
  private readonly logger = new Logger(EventBus.name);
  private readonly handlers = new Map<string, Set<Handler<DomainEvent>>>();

  subscribe<TEvent extends DomainEvent>(
    name: TEvent['name'],
    handler: Handler<TEvent>,
  ): () => void {
    const handlers = this.handlers.get(name) ?? new Set();
    handlers.add(handler as Handler<DomainEvent>);
    this.handlers.set(name, handlers);
    return () => handlers.delete(handler as Handler<DomainEvent>);
  }

  async publish<TEvent extends DomainEvent>(event: TEvent): Promise<void> {
    if (Transactions.isActive()) {
      throw new Error(`Publish ${event.name} after the transaction commits, not inside it`);
    }
    const handlers = [...(this.handlers.get(event.name) ?? [])];
    const results = await Promise.allSettled(handlers.map(async (handler) => handler(event)));
    for (const result of results) {
      if (result.status === 'rejected') {
        this.logger.error(`A handler of ${event.name} failed: ${String(result.reason)}`);
      }
    }
  }
}
