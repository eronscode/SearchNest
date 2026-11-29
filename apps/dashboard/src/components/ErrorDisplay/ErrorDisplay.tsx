import { WarningCircleIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export type ErrorDisplayProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
};

export const ErrorDisplay = ({ title, description, action }: ErrorDisplayProps) => {
  const { t: tc } = useTranslation('common');

  return (
    <div role="alert" className="grid min-h-dvh place-items-center px-4">
      <div className="grid max-w-sm justify-items-center gap-2 text-center">
        <WarningCircleIcon className="size-8 text-warn" aria-hidden />
        <p className="text-base font-semibold">{title ?? tc('errors.generic')}</p>
        {description && <p className="text-fg-2">{description}</p>}
        {action}
      </div>
    </div>
  );
};
