import { ClockIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';
import { formatPercent } from '@/utils/format';
import { useDismissedImports } from '../hooks/useDismissedImports';
import { type Import, isActive } from '../types';
import { importTitle, onlyAddsFields } from '../utils';

export type ImportStatusCardProps = { imports: readonly Import[] };

const runningLabelKey = (item: Import) => {
  if (onlyAddsFields(item)) return 'status-card.adding-fields';
  if (item.kind === 'import')
    return item.replace ? 'status-card.replacing' : 'status-card.importing';
  return `status-card.running.${item.kind}` as const;
};

export const ImportStatusCard = ({ imports }: ImportStatusCardProps) => {
  const { t } = useTranslation('imports');
  const { isDismissed, dismiss } = useDismissedImports();
  const active = imports.filter(isActive);
  const running = active.find((item) => item.status === 'processing');
  const queued = active.filter((item) => item.status === 'queued');
  const lastFinished = imports.find((item) => !isActive(item));
  const failed =
    active.length === 0 && lastFinished?.status === 'failed' && !isDismissed(lastFinished.id)
      ? lastFinished
      : undefined;
  const current = running ?? queued.at(-1) ?? failed;
  if (!current) return null;

  const waiting = queued.filter((item) => item !== current).length;
  const title = importTitle(current);
  const isFieldChange = current.kind === 'change_fields';

  return (
    <section
      aria-live="polite"
      className={cn(
        'grid gap-2 rounded-panel border px-4 py-3 text-[13px]',
        current === failed ? 'border-danger/30 bg-danger/5' : 'border-line bg-surface',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          {current === failed && (
            <WarningCircleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
          )}
          {current.status === 'queued' && (
            <ClockIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warn" />
          )}
          <div className="grid min-w-0 gap-0.5">
            <b className="font-medium">
              {current === failed
                ? isFieldChange
                  ? t('status-card.failed-change-fields')
                  : t('status-card.failed', { title })
                : current.status === 'queued'
                  ? isFieldChange
                    ? t('status-card.queued-change-fields')
                    : t('status-card.queued', { title })
                  : t(runningLabelKey(current), {
                      title,
                      progress: formatPercent(current.progress),
                    })}
            </b>
            {current === failed && current.failureReason && (
              <span className="text-fg-2">{current.failureReason}</span>
            )}
            {waiting > 0 && (
              <span className="text-fg-2">{t('status-card.more-queued', { count: waiting })}</span>
            )}
          </div>
        </div>
        {current === failed && (
          <button
            type="button"
            aria-label={t('status-card.dismiss')}
            onClick={() => dismiss(current.id)}
            className="grid size-6 place-items-center rounded-control text-fg-3 hover:bg-surface-2 hover:text-fg"
          >
            <XIcon aria-hidden className="size-4" />
          </button>
        )}
      </div>
      {current.status === 'processing' && !onlyAddsFields(current) && (
        <ProgressBar share={current.progress} label={title} className="h-1" />
      )}
    </section>
  );
};
