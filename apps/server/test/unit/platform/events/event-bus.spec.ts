import type { DataSource, EntityManager } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { Transactions } from '@/platform/database/transactions.js';
import { EventBus } from '@/platform/events/event-bus.js';

const fakeDataSource = {
  transaction: (work: (manager: EntityManager) => Promise<unknown>) => work({} as EntityManager),
} as unknown as DataSource;

describe('EventBus', () => {
  it('delivers an event to every subscriber of its name', async () => {
    const bus = new EventBus();
    const received: string[] = [];
    bus.subscribe('a', () => void received.push('first'));
    bus.subscribe('a', () => void received.push('second'));
    bus.subscribe('b', () => void received.push('other'));

    await bus.publish({ name: 'a', payload: {} });

    expect(received).toEqual(['first', 'second']);
  });

  it('stops delivering after unsubscribe', async () => {
    const bus = new EventBus();
    let calls = 0;
    const unsubscribe = bus.subscribe('a', () => void calls++);

    unsubscribe();
    await bus.publish({ name: 'a', payload: {} });

    expect(calls).toBe(0);
  });

  it('never fails the publisher when a handler fails', async () => {
    const bus = new EventBus();
    let delivered = false;
    bus.subscribe('a', () => {
      throw new Error('handler broke');
    });
    bus.subscribe('a', async () => {
      delivered = true;
    });

    await expect(bus.publish({ name: 'a', payload: {} })).resolves.toBeUndefined();
    expect(delivered).toBe(true);
  });

  it('refuses to publish inside a transaction', async () => {
    const bus = new EventBus();
    const transactions = new Transactions(fakeDataSource);

    await expect(transactions.run(() => bus.publish({ name: 'a', payload: {} }))).rejects.toThrow(
      'after the transaction commits',
    );
  });
});
