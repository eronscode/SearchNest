import type { ImportResponse, ImportStatus } from '@searchnest/contracts';
import { PROGRESS_POLL_MS, QUEUED_POLL_MAX_MS, QUEUED_POLL_STEP_MS } from './constants';

export type Import = ImportResponse;

const ACTIVE_STATUSES: readonly ImportStatus[] = ['queued', 'processing'];

export const isActive = (item: Pick<Import, 'status'>) => ACTIVE_STATUSES.includes(item.status);

export const pollInterval = (items: readonly Import[] | undefined, now = Date.now()) => {
  const active = items?.filter(isActive) ?? [];
  if (active.length === 0) return false;
  if (active.some((item) => item.status === 'processing')) return PROGRESS_POLL_MS;
  const waited = Math.min(...active.map((item) => now - Date.parse(item.createdAt)));
  const doublings = Math.max(0, Math.floor(waited / QUEUED_POLL_STEP_MS));
  return Math.min(QUEUED_POLL_MAX_MS, PROGRESS_POLL_MS * 2 ** doublings);
};
