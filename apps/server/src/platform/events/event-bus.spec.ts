import { describe, expect, it } from 'vitest';
import { EventBus } from './event-bus.js';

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
});
