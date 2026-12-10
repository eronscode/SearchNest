import { describe, expect, it } from 'vitest';
import { buildImport } from '@/test/builders';
import { pollInterval } from './types';

const now = Date.parse('2026-12-10T10:00:00.000Z');
const queuedFor = (seconds: number) =>
  buildImport({ status: 'queued', createdAt: new Date(now - seconds * 1000).toISOString() });

describe('pollInterval', () => {
  it('stops when nothing is queued or processing', () => {
    expect(pollInterval(undefined, now)).toBe(false);
    expect(pollInterval([buildImport({ status: 'succeeded' })], now)).toBe(false);
  });

  it('polls every 2 seconds while an import is processing', () => {
    expect(pollInterval([queuedFor(600), buildImport({ status: 'processing' })], now)).toBe(2_000);
  });

  it('waits longer the longer an import stays queued', () => {
    expect(pollInterval([queuedFor(10)], now)).toBe(2_000);
    expect(pollInterval([queuedFor(45)], now)).toBe(4_000);
    expect(pollInterval([queuedFor(75)], now)).toBe(8_000);
    expect(pollInterval([queuedFor(105)], now)).toBe(16_000);
    expect(pollInterval([queuedFor(600)], now)).toBe(30_000);
  });

  it('goes back to 2 seconds when a new import is queued', () => {
    expect(pollInterval([queuedFor(600), queuedFor(5)], now)).toBe(2_000);
  });
});
