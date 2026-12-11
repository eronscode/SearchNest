import {
  ArrowCounterClockwiseIcon,
  FileCsvIcon,
  FileIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { Table } from '@/components/Table';
import { Routes } from '@/config/routes';
import { cn } from '@/utils/cn';
import { formatNumber, formatRelativeTime } from '@/utils/format';
import type { Import } from '../types';
import { formatOf } from '../detection/types';
import { acceptedCount, fieldChangeResult, importTitle, isDestructive } from '../utils';
import { ImportStatusBadge } from './ImportStatusBadge';

type ImportRowProps = { workspaceId: string; item: Import };

const RecordsCell = ({ item }: { item: Import }) => {
  const { t } = useTranslation('imports');
  if (item.status === 'queued') return <span className="text-fg-3">{t('table.waiting')}</span>;
  if (item.status === 'failed') {
    return <span className="text-danger">{item.failureReason}</span>;
  }
  if (isDestructive(item)) {
    return item.previousRecordCount ? (
      <span className="text-danger tabular-nums">
        {t('table.removed', { number: formatNumber(item.previousRecordCount) })}
      </span>
    ) : null;
  }
  if (item.status === 'processing') return null;
  if (item.kind === 'change_fields') {
    return <span className="tabular-nums">{fieldChangeResult(item)}</span>;
  }
  if (item.replace && item.previousRecordCount !== null) {
    return (
      <span className="tabular-nums">
        {t('table.replaced', {
          before: formatNumber(item.previousRecordCount),
          after: formatNumber(acceptedCount(item)),
        })}
      </span>
    );
  }
  return <span className="tabular-nums">{recordChange(item, t)}</span>;
};

const recordChange = (item: Import, t: TFunction<'imports'>) => {
  const added = t('table.added', { number: formatNumber(item.createdCount) });
  const updated = t('table.updated', { number: formatNumber(item.updatedCount) });
  if (item.createdCount > 0 && item.updatedCount > 0) return `${added}, ${updated}`;
  if (item.createdCount > 0) return added;
  if (item.updatedCount > 0) return updated;
  return t('table.no-change');
};

const ImportRow = ({ workspaceId, item }: ImportRowProps) => {
  const Icon =
    item.kind === 'start_over'
      ? ArrowCounterClockwiseIcon
      : item.kind === 'change_fields'
        ? PencilSimpleIcon
        : item.kind !== 'import'
          ? TrashIcon
          : formatOf(item.fileName ?? '') === 'csv'
            ? FileCsvIcon
            : FileIcon;
  const to = generatePath(Routes.workspace.importDetail, {
    workspaceId,
    indexId: item.indexId,
    importId: item.id,
  });

  return (
    <Table.Row>
      <Table.Cell>
        <div className="flex items-center gap-2.5">
          <Icon
            aria-hidden
            className={cn(
              'size-[18px] shrink-0',
              isDestructive(item) ? 'text-danger' : 'text-fg-3',
            )}
          />
          <div className="grid min-w-0">
            {item.kind === 'import' ? (
              <Link to={to} className="truncate font-medium text-fg">
                {importTitle(item)}
              </Link>
            ) : (
              <span className="truncate font-medium text-fg">{importTitle(item)}</span>
            )}
            {item.createdBy?.name && (
              <span className="truncate text-xs text-fg-3">{item.createdBy.name}</span>
            )}
          </div>
        </div>
      </Table.Cell>
      <Table.Cell>
        <ImportStatusBadge status={item.status} />
      </Table.Cell>
      <Table.Cell align="end" className="whitespace-nowrap">
        <RecordsCell item={item} />
      </Table.Cell>
      <Table.Cell align="end" className="tabular-nums">
        {item.status === 'succeeded' && item.kind === 'import' ? (
          item.rejectedCount > 0 ? (
            <Link to={to} className="text-danger">
              {formatNumber(item.rejectedCount)}
            </Link>
          ) : (
            <span className="text-fg-3">0</span>
          )
        ) : null}
      </Table.Cell>
      <Table.Cell className="whitespace-nowrap text-fg-2">
        {formatRelativeTime(item.createdAt)}
      </Table.Cell>
    </Table.Row>
  );
};

export type ImportsTableProps = { workspaceId: string; imports?: readonly Import[] };

export const ImportsTable = ({ workspaceId, imports }: ImportsTableProps) => {
  const { t } = useTranslation('imports');

  return (
    <Table>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell className="min-w-[200px]">{t('table.import')}</Table.HeaderCell>
          <Table.HeaderCell>{t('table.status')}</Table.HeaderCell>
          <Table.HeaderCell align="end">{t('table.records')}</Table.HeaderCell>
          <Table.HeaderCell align="end">{t('table.rejected')}</Table.HeaderCell>
          <Table.HeaderCell>{t('table.started')}</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      {imports ? (
        <Table.Body>
          {imports.map((item) => (
            <ImportRow key={item.id} workspaceId={workspaceId} item={item} />
          ))}
        </Table.Body>
      ) : (
        <Table.Skeleton columns={5} rows={3} label={t('table.loading')} />
      )}
    </Table>
  );
};
