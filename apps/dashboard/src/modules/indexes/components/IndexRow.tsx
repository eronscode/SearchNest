import { ArrowRightIcon, CaretRightIcon, DatabaseIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { Table } from '@/components/Table';
import { Routes } from '@/config/routes';
import type { Import } from '@/modules/imports/types';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import type { SearchIndex } from '../types';
import { IndexActivity } from './IndexActivity';
import { IndexStatusBadge } from './IndexStatusBadge';
import { nextStepOf } from './nextStep';

export type IndexRowProps = { workspaceId: string; index: SearchIndex; latestImport?: Import };

export const IndexRow = ({ workspaceId, index, latestImport }: IndexRowProps) => {
  const { t } = useTranslation('indexes');

  return (
    <Table.Row isInteractive>
      <Table.Cell className="py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-control bg-surface-2 text-fg-2">
            <DatabaseIcon aria-hidden className="size-4" />
          </span>
          <Link
            to={generatePath(Routes.workspace.indexData, { workspaceId, indexId: index.id })}
            className="truncate text-sm font-semibold text-fg after:absolute after:inset-0 hover:no-underline focus-visible:outline-none focus-visible:after:rounded-panel focus-visible:after:shadow-ring"
          >
            {index.name}
          </Link>
          <IndexStatusBadge status={index.status} />
        </div>
      </Table.Cell>
      <Table.Cell align="end" className="hidden text-sm tabular-nums md:table-cell">
        {index.recordCount > 0 ? (
          formatNumber(index.recordCount)
        ) : (
          <span className="text-fg-3">{t('list.none-yet')}</span>
        )}
      </Table.Cell>
      <Table.Cell className="hidden md:table-cell">
        <IndexActivity latestImport={latestImport} />
      </Table.Cell>
      <Table.Cell className="hidden text-sm whitespace-nowrap text-fg-2 lg:table-cell">
        <time dateTime={index.createdAt} title={formatDateTime(index.createdAt)}>
          {formatDate(index.createdAt)}
        </time>
      </Table.Cell>
      <Table.Cell className="whitespace-nowrap">
        <span className="hidden font-medium text-accent-text md:inline">
          {t(`next-steps.${nextStepOf(index)}`)}
        </span>
        <ArrowRightIcon aria-hidden className="ml-1 hidden size-3.5 text-accent-text md:inline" />
        <CaretRightIcon aria-hidden className="size-4 text-fg-3 md:hidden" />
      </Table.Cell>
    </Table.Row>
  );
};
