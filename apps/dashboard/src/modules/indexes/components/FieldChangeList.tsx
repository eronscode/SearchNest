import type { FieldChange } from '@searchnest/contracts';
import type { FieldType } from '@searchnest/fields';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

export type FieldChangeListProps = { changes: readonly FieldChange[] };

const chip = 'rounded-control bg-surface-2 px-1.5 py-px font-mono text-xs';

export const FieldChangeList = ({ changes }: FieldChangeListProps) => {
  const { t } = useTranslation('indexes');
  const typeName = (type: FieldType) => t(`field-types.${type}`);
  const deletes = changes.filter((change) => change.change === 'delete');
  const types = changes.filter((change) => change.change === 'type');
  const adds = changes.filter((change) => change.change === 'add');

  return (
    <dl className="mt-3 border-y border-line text-[13px]">
      {deletes.length > 0 && (
        <Group label={t('fields.changes.delete')}>
          {deletes.map((change) => (
            <del key={change.name} className={cn(chip, 'bg-danger/10 text-danger')}>
              {change.name}
            </del>
          ))}
        </Group>
      )}
      {types.length > 0 && (
        <Group label={t('fields.changes.type')}>
          {types.map((change) => (
            <span key={change.name} className="flex items-center gap-1.5">
              <span className={chip}>{change.name}</span>
              <span className="font-mono text-xs text-fg-2">
                {t('fields.changes.type-to', {
                  from: typeName(change.from),
                  to: typeName(change.to),
                })}
              </span>
            </span>
          ))}
        </Group>
      )}
      {adds.length > 0 && (
        <Group label={t('fields.changes.add')}>
          {adds.map((change) => (
            <span key={change.name} className={chip} title={typeName(change.type)}>
              {change.name}
            </span>
          ))}
        </Group>
      )}
    </dl>
  );
};

const Group = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-3 border-b border-line py-2 last:border-b-0">
    <dt className="w-16 shrink-0 text-fg-2">{label}</dt>
    <dd className="flex flex-wrap items-center gap-1.5">{children}</dd>
  </div>
);
