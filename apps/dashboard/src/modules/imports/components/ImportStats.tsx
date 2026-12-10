import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber, formatPercent } from '@/utils/format';
import { type Import, isActive } from '../types';
import { acceptedCount } from '../utils';

type StatProps = { label: string; value: ReactNode; hint?: ReactNode; tone?: 'danger' };

const Stat = ({ label, value, hint, tone }: StatProps) => (
  <div className="grid gap-1 rounded-panel border border-line bg-surface p-4 shadow-card">
    <span className="text-xs text-fg-3">{label}</span>
    <span
      className={tone === 'danger' ? 'text-xl font-semibold text-danger' : 'text-xl font-semibold'}
    >
      {value}
    </span>
    {hint && <span className="text-xs text-fg-2">{hint}</span>}
  </div>
);

export type ImportStatsProps = { item: Import };

export const ImportStats = ({ item }: ImportStatsProps) => {
  const { t } = useTranslation('imports');

  if (item.kind !== 'import') {
    return item.previousRecordCount === null ? null : (
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t('detail.removed')} value={formatNumber(item.previousRecordCount)} />
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {isActive(item) ? (
        <Stat label={t('detail.progress')} value={formatPercent(item.progress)} />
      ) : (
        <Stat label={t('detail.rows')} value={formatNumber(item.receivedCount)} />
      )}
      <Stat
        label={t('detail.accepted')}
        value={formatNumber(acceptedCount(item))}
        hint={
          item.replace && item.previousRecordCount !== null
            ? t('detail.replaced', { previous: formatNumber(item.previousRecordCount) })
            : t('detail.accepted-split', {
                updated: formatNumber(item.updatedCount),
                created: formatNumber(item.createdCount),
              })
        }
      />
      <Stat
        label={t('detail.rejected')}
        value={formatNumber(item.rejectedCount)}
        tone={item.rejectedCount > 0 ? 'danger' : undefined}
        hint={
          item.rejectedCount > 0 && item.status === 'succeeded'
            ? t('detail.rejected-hint')
            : undefined
        }
      />
    </div>
  );
};
