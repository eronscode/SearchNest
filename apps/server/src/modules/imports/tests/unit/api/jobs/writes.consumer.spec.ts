import type { CommandBus } from '@nestjs/cqrs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Config } from '@/platform/config/config.js';
import type { Queue, ReceivedMessage } from '@/platform/queues/queue.js';
import { WritesConsumer } from '@/modules/imports/api/jobs/writes.consumer.js';
import type { ProcessImportCommand } from '@/modules/imports/application/command/process-import/process-import.command.js';

const importMessage = (receiveCount = 1): ReceivedMessage => ({
  body: JSON.stringify({ type: 'import', importId: 'import-1' }),
  receipt: 'receipt-1',
  receiveCount,
});

const untilAborted = (signal: AbortSignal) =>
  new Promise<never>((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason as Error), { once: true });
  });

function setUp(messages: ReceivedMessage[] = [importMessage()]) {
  const queue = {
    send: vi.fn(),
    receive: vi.fn(async ({ signal }: { signal?: AbortSignal }) => {
      const next = messages.shift();
      if (next) return [next];
      return signal ? untilAborted(signal) : [];
    }),
    delete: vi.fn(async () => undefined),
    extendVisibility: vi.fn(async () => undefined),
  } satisfies Queue;
  const execute = vi.fn(async (_command: ProcessImportCommand): Promise<void> => undefined);
  const config = { aws: { writesQueueUrl: 'https://sqs.test/writes.fifo' } } as Config;
  const consumer = new WritesConsumer(queue, config, { execute } as unknown as CommandBus);
  return { queue, execute, consumer };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('WritesConsumer', () => {
  it('hides the message for 5 minutes, processes the import and deletes the message', async () => {
    const { queue, execute, consumer } = setUp();

    await consumer.processOnce(0);

    expect(queue.receive).toHaveBeenCalledWith(
      expect.objectContaining({ maxMessages: 1, visibilitySeconds: 300 }),
    );
    expect(execute.mock.calls[0]![0]).toMatchObject({
      importId: 'import-1',
      options: { lastAttempt: false },
    });
    expect(queue.delete).toHaveBeenCalledWith('receipt-1');
  });

  it('tells the import when this is its last try', async () => {
    const { execute, consumer } = setUp([importMessage(5)]);

    await consumer.processOnce(0);

    expect(execute.mock.calls[0]![0].options.lastAttempt).toBe(true);
  });

  it('keeps a message whose import failed, so it is tried again', async () => {
    const { queue, execute, consumer } = setUp();
    execute.mockRejectedValueOnce(new Error('OpenSearch is down'));

    await consumer.processOnce(0);

    expect(queue.delete).not.toHaveBeenCalled();
    expect(queue.extendVisibility).not.toHaveBeenCalled();
  });

  it('deletes a message it cannot read without processing anything', async () => {
    const { queue, execute, consumer } = setUp([{ ...importMessage(), body: 'not json' }]);

    await consumer.processOnce(0);

    expect(execute).not.toHaveBeenCalled();
    expect(queue.delete).toHaveBeenCalledWith('receipt-1');
  });

  it('keeps the message hidden while the import runs, and stops the run if that fails', async () => {
    vi.useFakeTimers();
    const { queue, execute, consumer } = setUp();
    execute.mockImplementation(({ options }) => untilAborted(options.signal!));
    queue.extendVisibility
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('The receipt is no longer valid'));

    const processing = consumer.processOnce(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(queue.extendVisibility).toHaveBeenLastCalledWith('receipt-1', 300);
    expect(execute.mock.calls[0]![0].options.signal!.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(60_000);
    await processing;

    expect(execute.mock.calls[0]![0].options.signal!.aborted).toBe(true);
    expect(queue.delete).not.toHaveBeenCalled();
  });

  it('on shutdown stops the run, makes its message visible again and stops reading', async () => {
    const { queue, execute, consumer } = setUp();
    let started!: () => void;
    const running = new Promise<void>((resolve) => (started = resolve));
    execute.mockImplementation(({ options }) => {
      started();
      return untilAborted(options.signal!);
    });

    consumer.onApplicationBootstrap();
    await running;
    await consumer.beforeApplicationShutdown();

    expect(queue.extendVisibility).toHaveBeenCalledWith('receipt-1', 0);
    expect(queue.delete).not.toHaveBeenCalled();
    expect(queue.receive).toHaveBeenCalledTimes(1);
  });
});
