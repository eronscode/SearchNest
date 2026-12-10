import { useTranslation } from 'react-i18next';
import { Panel } from '@/components/Panel';
import { formatNumber } from '@/utils/format';
import type { Import } from '../types';

export type ConversionsPanelProps = { conversions: Import['conversions'] };

export const ConversionsPanel = ({ conversions }: ConversionsPanelProps) => {
  const { t } = useTranslation('imports');
  if (conversions.length === 0) return null;

  return (
    <Panel>
      <Panel.Header
        title={t('detail.converted-title')}
        description={t('detail.converted-description')}
      />
      <ul className="border-t border-line">
        {conversions.map(({ field, count }) => (
          <li
            key={field}
            className="flex justify-between gap-3 border-b border-line px-[18px] py-2.5 text-[13px] last:border-b-0"
          >
            <span className="font-mono">{field}</span>
            <span className="text-fg-2 tabular-nums">
              {t('detail.converted-count', { count, formatted: formatNumber(count) })}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
};
