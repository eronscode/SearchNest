import { CheckIcon, CircleNotchIcon, WarningCircleIcon } from '@phosphor-icons/react';
import type { ImportStatus } from '@searchnest/contracts';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeProps } from '@/components/Badge';

const TONES: Record<ImportStatus, BadgeProps['tone']> = {
  queued: 'neutral',
  processing: 'warn',
  succeeded: 'accent',
  failed: 'danger',
};

export type ImportStatusBadgeProps = { status: ImportStatus };

export const ImportStatusBadge = ({ status }: ImportStatusBadgeProps) => {
  const { t } = useTranslation('imports');
  return (
    <Badge tone={TONES[status]}>
      {status === 'processing' && <CircleNotchIcon aria-hidden className="animate-spin" />}
      {status === 'succeeded' && <CheckIcon aria-hidden />}
      {status === 'failed' && <WarningCircleIcon aria-hidden />}
      {t(`status.${status}`)}
    </Badge>
  );
};
