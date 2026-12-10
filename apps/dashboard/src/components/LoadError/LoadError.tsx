import { WarningCircleIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';

export type LoadErrorProps = { message: string; onRetry: () => void };

export const LoadError = ({ message, onRetry }: LoadErrorProps) => {
  const { t: tc } = useTranslation('common');

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-line bg-surface px-4 py-3.5"
    >
      <span className="flex items-center gap-2 text-fg-2">
        <WarningCircleIcon aria-hidden className="size-[18px] text-warn" />
        {message}
      </span>
      <Button onClick={onRetry}>{tc('actions.try-again')}</Button>
    </div>
  );
};
