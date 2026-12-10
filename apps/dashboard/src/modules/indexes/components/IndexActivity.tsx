import { CheckCircleIcon, ClockIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/components/ProgressBar';
import { type Import, isActive } from '@/modules/imports/types';
import { formatPercent, formatRelativeTime } from '@/utils/format';

export type IndexActivityProps = { latestImport?: Import };

export const IndexActivity = ({ latestImport }: IndexActivityProps) => {
  const { t } = useTranslation('indexes');

  if (latestImport && isActive(latestImport)) {
    if (latestImport.status === 'queued') {
      return (
        <span className="flex items-center gap-1.5 text-warn">
          <ClockIcon aria-hidden className="size-3.5" />
          {t('list.queued')}
        </span>
      );
    }
    const label = t('list.importing', { progress: formatPercent(latestImport.progress) });
    return (
      <div className="grid max-w-[180px] gap-1.5">
        <span className="text-fg-2">{label}</span>
        <ProgressBar share={latestImport.progress} label={label} className="h-1" />
      </div>
    );
  }
  if (latestImport?.status === 'failed') {
    return (
      <span className="flex items-center gap-1.5 text-danger">
        <WarningCircleIcon aria-hidden className="size-3.5" />
        {t('list.last-failed')}
      </span>
    );
  }
  if (!latestImport) return <span className="text-fg-3">{t('list.no-imports')}</span>;
  return (
    <span className="flex items-center gap-1.5 text-fg-2">
      <CheckCircleIcon aria-hidden className="size-3.5 text-accent-text" />
      {formatRelativeTime(latestImport.finishedAt ?? latestImport.createdAt)}
    </span>
  );
};
