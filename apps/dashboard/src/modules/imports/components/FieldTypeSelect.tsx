import { FIELD_TYPES, type FieldType } from '@searchnest/fields';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Form } from '@/components/Form';

const isFieldType = (value: string): value is FieldType =>
  (FIELD_TYPES as readonly string[]).includes(value);

export type FieldTypeSelectProps = {
  field: string;
  value: FieldType;
  isDisabled?: boolean;
  onChange: (type: FieldType) => void;
};

export const FieldTypeSelect = ({ field, value, isDisabled, onChange }: FieldTypeSelectProps) => {
  const { t } = useTranslation('imports');
  const { t: ti } = useTranslation('indexes');
  const id = useId();

  return (
    <Form.Select
      id={id}
      label={t('check.type-of', { field })}
      isLabelHidden
      size="sm"
      wrapperClassName="w-[150px]"
      value={value}
      disabled={isDisabled}
      options={FIELD_TYPES.map((type) => ({ value: type, label: ti(`field-types.${type}`) }))}
      onChange={(event) => {
        if (isFieldType(event.target.value)) onChange(event.target.value);
      }}
    />
  );
};
