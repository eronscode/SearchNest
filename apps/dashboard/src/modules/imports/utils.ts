import { i18n } from '@/lib/i18n';
import { formatNumber } from '@/utils/format';
import type { Import } from './types';

export const importTitle = (item: Import) =>
  item.kind === 'import' ? (item.fileName ?? item.id) : i18n.t(`imports:kinds.${item.kind}`);

export const acceptedCount = (item: Import) => item.createdCount + item.updatedCount;

export const isDestructive = (item: Import) =>
  item.kind === 'delete_records' || item.kind === 'start_over';

export const onlyAddsFields = (item: Import) =>
  item.kind === 'change_fields' &&
  item.fieldChanges.length > 0 &&
  item.fieldChanges.every((change) => change.change === 'add');

export const fieldChangeResult = (item: Import) =>
  onlyAddsFields(item)
    ? i18n.t('imports:table.fields-added', {
        names: item.fieldChanges.map((change) => change.name).join(', '),
      })
    : [
        i18n.t('imports:table.updated', { number: formatNumber(item.updatedCount) }),
        ...item.clearedValues.map(({ field, count }) =>
          i18n.t('imports:table.cleared', { field, number: formatNumber(count) }),
        ),
      ].join(', ');
