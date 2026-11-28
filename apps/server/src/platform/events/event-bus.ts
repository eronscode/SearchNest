import { Injectable } from '@nestjs/common';

export type DomainEvent<TName extends string = string, TPayload = unknown> = {
  name: TName;
  payload: TPayload;
};

type Handler<TEvent extends DomainEvent> = (event: TEvent) => Promise<void> | void;

@Injectable()
export class EventBus {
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
    for (const handler of this.handlers.get(event.name) ?? []) {
      await handler(event);
    }
  }
}
