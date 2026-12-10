import type { DetectedField } from '@searchnest/fields';
import { PRIMARY_KEY_TYPES } from '@searchnest/fields';
import { useTranslation } from 'react-i18next';

const MAX_COLUMNS = 3;
const KEY_LIKE = /(^id$|_id$|^id_|key|code|sku|ref|uuid|number|slug)/i;

const closestColumns = (fields: readonly DetectedField[]) =>
  fields
    .filter((field) => field.primaryKeyProblem && PRIMARY_KEY_TYPES.includes(field.type))
    .sort((a, b) => Number(KEY_LIKE.test(b.name)) - Number(KEY_LIKE.test(a.name)))
    .slice(0, MAX_COLUMNS);

export type NoPrimaryKeyProps = { fields: readonly DetectedField[] };

export const NoPrimaryKey = ({ fields }: NoPrimaryKeyProps) => {
  const { t } = useTranslation('imports');
  const closest = closestColumns(fields);

  const reason = (field: DetectedField) => {
    const problem = field.primaryKeyProblem!;
    if (problem.kind === 'empty') return t('check.no-key.empty', { count: problem.count });
    if (problem.kind === 'duplicate') {
      return t('check.no-key.duplicate', {
        value: problem.value,
        first: problem.rows[0],
        second: problem.rows[1],
      });
    }
    return t('check.no-key.too_long', { row: problem.row });
  };

  return (
    <div role="alert" className="grid gap-2 rounded-control bg-warn-soft p-3 text-[13px] text-warn">
      <b className="font-medium">{t('check.no-key.title')}</b>
      <p className="text-fg-2">{t('check.no-key.description')}</p>
      {closest.length > 0 && (
        <div className="grid gap-1 text-fg-2">
          <span>{t('check.no-key.closest')}</span>
          <ul className="grid gap-0.5">
            {closest.map((field) => (
              <li key={field.name}>
                <code className="font-mono text-fg">{field.name}</code>: {reason(field)}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-fg-2">{t('check.no-key.fix')}</p>
    </div>
  );
};
