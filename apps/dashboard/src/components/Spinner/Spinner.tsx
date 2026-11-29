import { CircleNotchIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

export type SpinnerProps = { isFullscreen?: boolean; className?: string };

export const Spinner = ({ isFullscreen = false, className }: SpinnerProps) => {
  const { t: tc } = useTranslation('common');

  return (
    <div
      role="status"
      aria-label={tc('loading')}
      className={cn('flex justify-center', isFullscreen && 'min-h-dvh items-center', className)}
    >
      <CircleNotchIcon className="size-6 animate-spin text-fg-3" aria-hidden />
    </div>
  );
};
