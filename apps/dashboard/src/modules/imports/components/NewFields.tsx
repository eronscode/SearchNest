import type { DetectedField, FieldType } from '@searchnest/fields';
import { Trans, useTranslation } from 'react-i18next';
import { Badge } from '@/components/Badge';
import { FieldTypeSelect } from './FieldTypeSelect';

export type NewFieldChoice = { add: boolean; type: FieldType };

export type NewFieldsProps = {
  indexName: string;
  fields: readonly DetectedField[];
  deletedNames?: ReadonlySet<string>;
  choices: Readonly<Record<string, NewFieldChoice>>;
  isDisabled?: boolean;
  onChange: (name: string, choice: NewFieldChoice) => void;
};

export const NewFields = ({
  indexName,
  fields,
  deletedNames,
  choices,
  isDisabled,
  onChange,
}: NewFieldsProps) => {
  const { t } = useTranslation('imports');

  return (
    <section className="grid gap-2 rounded-panel border border-line p-3.5">
      <div className="grid gap-0.5">
        <b className="font-medium">{t('new-fields.title', { count: fields.length })}</b>
        <span className="text-[13px] text-fg-2">
          <Trans
            t={t}
            i18nKey="new-fields.description"
            values={{ index: indexName }}
            components={{ index: <b className="font-medium text-fg" /> }}
          />
        </span>
      </div>
      <ul className="grid divide-y divide-line">
        {fields.map((field) => {
          const choice = choices[field.name]!;
          return (
            <li key={field.name} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5">
              <label className="flex min-w-0 flex-1 items-start gap-2.5">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-[var(--color-accent)]"
                  checked={choice.add}
                  disabled={isDisabled}
                  onChange={(event) =>
                    onChange(field.name, { ...choice, add: event.target.checked })
                  }
                />
                <span className="grid min-w-0">
                  <span className="flex min-w-0 items-center gap-2">
                    <code className="truncate font-mono text-[13px]">{field.name}</code>
                    {deletedNames?.has(field.name.toLowerCase()) && (
                      <Badge>{t('new-fields.deleted-before')}</Badge>
                    )}
                  </span>
                  <span className="truncate text-xs text-fg-3">
                    {t('new-fields.values', { values: field.examples })}
                  </span>
                </span>
              </label>
              {choice.add ? (
                <FieldTypeSelect
                  field={field.name}
                  value={choice.type}
                  isDisabled={isDisabled}
                  onChange={(type) => onChange(field.name, { ...choice, type })}
                />
              ) : (
                <span className="w-[150px] text-[13px] text-fg-3">{t('new-fields.ignored')}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
