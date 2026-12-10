import { i18n } from '@/lib/i18n';
import type { Import } from './types';

export const importTitle = (item: Import) =>
  item.kind === 'import' ? (item.fileName ?? item.id) : i18n.t(`imports:kinds.${item.kind}`);

export const acceptedCount = (item: Import) => item.createdCount + item.updatedCount;

export const isDestructive = (item: Import) =>
  item.kind === 'delete_records' || item.kind === 'start_over';
