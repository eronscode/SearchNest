import {
  CheckIcon,
  FileCodeIcon,
  FileCsvIcon,
  ListBulletsIcon,
  RowsIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import type { FieldDefinition } from '@searchnest/contracts';
import { type FieldType, PRIMARY_KEY_TYPES } from '@searchnest/fields';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { Panel } from '@/components/Panel';
import { Table } from '@/components/Table';
import { formatBytes, formatNumber } from '@/utils/format';
import { type Detection, formatOf } from '../detection/types';
import { BadValues } from './BadValues';
import { FieldTypeSelect } from './FieldTypeSelect';
import { NoPrimaryKey } from './NoPrimaryKey';

export type CheckFieldsProps = {
  file: File;
  detection: Detection;
  isBusy: boolean;
  onChooseAnother: () => void;
  onConfirm: (fields: FieldDefinition[]) => void;
};

export const CheckFields = ({
  file,
  detection,
  isBusy,
  onChooseAnother,
  onConfirm,
}: CheckFieldsProps) => {
  const { t } = useTranslation('imports');
  const { t: ti } = useTranslation('indexes');
  const [types, setTypes] = useState<Record<string, FieldType>>(() =>
    Object.fromEntries(detection.fields.map((field) => [field.name, field.type])),
  );
  const [chosenId, setChosenId] = useState('');
  const [isIdMissing, setIsIdMissing] = useState(false);

  const typeOf = (name: string) => types[name] ?? 'text';
  const idCandidates = detection.fields.filter(
    (field) => field.unique && PRIMARY_KEY_TYPES.includes(typeOf(field.name)),
  );
  const onlyCandidate = idCandidates.length === 1 ? idCandidates[0]!.name : '';
  const primaryKey = idCandidates.some((field) => field.name === chosenId)
    ? chosenId
    : onlyCandidate;
  const toCheck = detection.fields.filter((field) => field.invalidCounts[typeOf(field.name)] > 0);

  const confirm = () => {
    if (!primaryKey) {
      setIsIdMissing(true);
      return;
    }
    onConfirm(
      detection.fields.map((field) => ({
        name: field.name,
        type: typeOf(field.name),
        isPrimaryKey: field.name === primaryKey,
      })),
    );
  };

  return (
    <Panel>
      <Panel.Header
        title={t('check.title')}
        description={
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge>
              {formatOf(file.name) === 'csv' ? (
                <FileCsvIcon aria-hidden />
              ) : (
                <FileCodeIcon aria-hidden />
              )}
              <span className="max-w-[240px] truncate">{file.name}</span>
              <span className="text-fg-3">{formatBytes(file.size)}</span>
            </Badge>
            <Badge>
              <RowsIcon aria-hidden />
              {t('check.rows', {
                count: detection.rowCount,
                rows: formatNumber(detection.rowCount),
              })}
            </Badge>
            <Badge>
              <ListBulletsIcon aria-hidden />
              {t('check.fields', { count: detection.fields.length })}
            </Badge>
          </span>
        }
        actions={
          toCheck.length > 0 && (
            <Badge tone="warn">
              <WarningIcon aria-hidden />
              {t('check.warnings', { count: toCheck.length })}
            </Badge>
          )
        }
      />
      <Panel.Body className="grid gap-4">
        <p className="text-[13px] text-fg-2">{t('check.description')}</p>
        {idCandidates.length > 0 ? (
          <Form.Select
            id="check-id-field"
            label={t('check.primary-key')}
            wrapperClassName="max-w-[420px]"
            value={primaryKey}
            disabled={isBusy}
            error={isIdMissing && !primaryKey ? t('check.primary-key-required') : undefined}
            helperText={t('check.primary-key-help')}
            options={[
              { value: '', label: t('check.primary-key-placeholder') },
              ...idCandidates.map((field) => ({ value: field.name, label: field.name })),
            ]}
            onChange={(event) => setChosenId(event.target.value)}
          />
        ) : (
          <NoPrimaryKey fields={detection.fields} />
        )}
        {detection.rejectedRowCount > 0 && (
          <p className="text-[13px] text-warn">
            {t('check.rejected-rows', { count: detection.rejectedRowCount })}
          </p>
        )}
        {detection.ignoredNames.length > 0 && (
          <p className="text-[13px] text-fg-2">
            {t('check.ignored', { names: detection.ignoredNames.join(', ') })}
          </p>
        )}
      </Panel.Body>
      <Table wrapperClassName="border-t border-line">
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>{t('check.field')}</Table.HeaderCell>
            <Table.HeaderCell>{t('check.type')}</Table.HeaderCell>
            <Table.HeaderCell>{t('check.values')}</Table.HeaderCell>
            <Table.HeaderCell isHidden>{t('check.actions')}</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {detection.fields.map((field) => {
            const type = typeOf(field.name);
            const invalid = field.invalidCounts[type];
            return (
              <Table.Row key={field.name} className="align-top">
                <Table.Cell className="whitespace-nowrap">
                  <span className="font-mono">{field.name}</span>
                  {field.name === primaryKey && <Badge className="ml-2">{ti('fields.id')}</Badge>}
                </Table.Cell>
                <Table.Cell className="py-2">
                  <FieldTypeSelect
                    field={field.name}
                    value={type}
                    isDisabled={isBusy}
                    onChange={(next) => setTypes((current) => ({ ...current, [field.name]: next }))}
                  />
                </Table.Cell>
                <Table.Cell className="max-w-[420px]">
                  <div className="truncate font-mono text-xs text-fg-2">
                    {t('check.examples', { examples: field.examples })}
                  </div>
                  {field.emptyCount > 0 && (
                    <div className="mt-1 text-xs text-fg-3">
                      {t('check.empty-rows', { count: field.emptyCount })}
                    </div>
                  )}
                  <BadValues field={field} type={type} />
                </Table.Cell>
                <Table.Cell align="end" className="py-2">
                  {invalid > 0 && type !== 'text' && field.invalidCounts.text < invalid && (
                    <Button
                      onClick={() => setTypes((current) => ({ ...current, [field.name]: 'text' }))}
                    >
                      {t('check.use-text')}
                    </Button>
                  )}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table>
      <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-2 rounded-b-panel border-t border-line bg-surface px-[18px] py-4 shadow-raised-up sm:flex-row sm:justify-end">
        <Button onClick={onChooseAnother} disabled={isBusy}>
          {t('check.choose-another')}
        </Button>
        <Button variant="primary" onClick={confirm} disabled={isBusy || idCandidates.length === 0}>
          <CheckIcon aria-hidden className="size-4" />
          {t('check.confirm', { rows: formatNumber(detection.rowCount) })}
        </Button>
      </div>
    </Panel>
  );
};
