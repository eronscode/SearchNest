import { WarningIcon } from '@phosphor-icons/react';
import type { DetectedField, FieldType } from '@searchnest/fields';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BadValuesDialog } from './BadValuesDialog';

const INLINE = 3;
const INLINE_LENGTH = 40;

const clip = (value: string) =>
  value.length > INLINE_LENGTH ? `${value.slice(0, INLINE_LENGTH)}…` : value;

export type BadValuesProps = { field: DetectedField; type: FieldType };

export const BadValues = ({ field, type }: BadValuesProps) => {
  const { t } = useTranslation('imports');
  const [isOpen, setIsOpen] = useState(false);
  const count = field.invalidCounts[type];
  if (count === 0) return null;
  const inline = field.invalidValues[type].slice(0, INLINE);

  return (
    <div className="mt-1 flex gap-1.5 text-xs text-warn">
      <WarningIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <div className="grid min-w-0 gap-0.5">
        <span>
          {t(`check.invalid.${type}`, { count })} {t('check.rejected', { count })}
        </span>
        <span className="text-fg-2">
          <span className="font-mono">
            {inline
              .map((item) => t('check.bad-value', { value: clip(item.value), row: item.row }))
              .join(', ')}
          </span>
          {count > inline.length && (
            <>
              {' '}
              <button
                type="button"
                className="font-medium text-accent-text hover:underline"
                onClick={() => setIsOpen(true)}
              >
                {t('check.see-all', { count })}
              </button>
            </>
          )}
        </span>
      </div>
      <BadValuesDialog field={field} type={type} isOpen={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
};
