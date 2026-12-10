import type { DetectedField, FieldType } from '@searchnest/fields';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Table } from '@/components/Table';
import { formatNumber } from '@/utils/format';

const PAGE_SIZE = 50;

export type BadValuesDialogProps = {
  field: DetectedField;
  type: FieldType;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const BadValuesDialog = ({ field, type, isOpen, onOpenChange }: BadValuesDialogProps) => {
  const { t } = useTranslation('imports');
  const [page, setPage] = useState(1);
  const values = field.invalidValues[type];
  const count = field.invalidCounts[type];
  const pages = Math.max(1, Math.ceil(values.length / PAGE_SIZE));
  const shown = values.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) setPage(1);
        onOpenChange(open);
      }}
    >
      <Dialog.Content className="sm:max-w-lg">
        <Dialog.Title>
          {t('check.bad-values.title', {
            field: field.name,
            type: t(`check.bad-values.types.${type}`),
          })}
        </Dialog.Title>
        <Dialog.Description className="mt-1 text-[13px]">
          {t('check.bad-values.description', { count })}
        </Dialog.Description>
        <Dialog.Body className="grid gap-3 px-0 py-0 sm:px-0">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell className="w-20">{t('check.bad-values.row')}</Table.HeaderCell>
                <Table.HeaderCell>{t('check.bad-values.value')}</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {shown.map((item) => (
                <Table.Row key={item.row}>
                  <Table.Cell className="tabular-nums text-fg-2">
                    {formatNumber(item.row)}
                  </Table.Cell>
                  <Table.Cell className="font-mono text-xs break-all">{item.value}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
          {count > values.length && (
            <p className="px-5 pb-3 text-xs text-fg-3 sm:px-6">
              {t('check.bad-values.kept', {
                kept: formatNumber(values.length),
                count: formatNumber(count),
              })}
            </p>
          )}
        </Dialog.Body>
        <Dialog.Footer className="sm:justify-between">
          {pages > 1 ? (
            <span className="flex items-center gap-2 text-[13px] text-fg-2">
              <Button disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
                {t('check.bad-values.previous')}
              </Button>
              {t('check.bad-values.page', { page, pages })}
              <Button disabled={page === pages} onClick={() => setPage((current) => current + 1)}>
                {t('check.bad-values.next')}
              </Button>
            </span>
          ) : (
            <span />
          )}
          <Dialog.Close asChild>
            <Button>{t('check.bad-values.close')}</Button>
          </Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};
