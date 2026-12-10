import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/Badge';
import { Panel } from '@/components/Panel';
import type { SearchIndex } from '../types';

export type FieldsPanelProps = { index: SearchIndex };

export const FieldsPanel = ({ index }: FieldsPanelProps) => {
  const { t } = useTranslation('indexes');
  const primaryKey = index.fields.find((field) => field.isPrimaryKey);

  return (
    <Panel>
      <Panel.Header
        title={t('fields.title')}
        description={t('fields.summary', {
          count: index.fields.length,
          id: primaryKey?.name ?? '',
        })}
      />
      <ul className="border-t border-line">
        {index.fields.map((field) => (
          <li
            key={field.name}
            className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-2.5 last:border-b-0"
          >
            <span className="flex items-center gap-2 font-mono text-[13px]">
              {field.name}
              {field.isPrimaryKey && <Badge>{t('fields.id')}</Badge>}
            </span>
            <Badge tone="accent">{t(`field-types.${field.type}`)}</Badge>
          </li>
        ))}
      </ul>
    </Panel>
  );
};
