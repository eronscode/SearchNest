import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/Badge';
import type { SearchIndex } from '../types';

export type IndexStatusBadgeProps = { status: SearchIndex['status'] };

export const IndexStatusBadge = ({ status }: IndexStatusBadgeProps) => {
  const { t } = useTranslation('indexes');
  if (status !== 'setting_up') return null;
  return <Badge tone="warn">{t('status.setting-up')}</Badge>;
};
