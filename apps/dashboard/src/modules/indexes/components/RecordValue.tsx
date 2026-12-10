import type { FieldType } from '@searchnest/fields';
import { useTranslation } from 'react-i18next';

export type RecordValueProps = { type: FieldType; value: unknown; isFull?: boolean };

export const RecordValue = ({ type, value, isFull }: RecordValueProps) => {
  const { t } = useTranslation('indexes');

  if (value === null || value === undefined || value === '') {
    return <span className="text-fg-3">{t('records.empty-value')}</span>;
  }
  if (Array.isArray(value)) return <>{value.map(String).join(', ')}</>;
  if (type === 'boolean') return <>{value ? t('records.yes') : t('records.no')}</>;
  if (type === 'number' && typeof value === 'number') {
    return <span className="tabular-nums">{String(value)}</span>;
  }
  if ((type === 'link' || type === 'image_link') && typeof value === 'string') {
    return (
      <a
        href={value}
        target="_blank"
        rel="noreferrer"
        className={isFull ? 'break-all' : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        {value}
      </a>
    );
  }
  return <>{typeof value === 'string' ? value : JSON.stringify(value)}</>;
};
