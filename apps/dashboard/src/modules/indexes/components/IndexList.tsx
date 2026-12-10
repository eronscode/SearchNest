import { DatabaseIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { LoadError } from '@/components/LoadError';
import { Panel } from '@/components/Panel';
import { Table } from '@/components/Table';
import { useGetLatestImports } from '@/modules/imports/api/getLatestImports';
import { useRefreshWhenImportsSettle } from '@/modules/imports/hooks/useRefreshWhenImportsSettle';
import { useGetIndexes } from '../api/getIndexes';
import { IndexRow } from './IndexRow';

export type IndexListProps = { workspaceId: string; newIndexAction?: ReactNode };

export const IndexList = ({ workspaceId, newIndexAction }: IndexListProps) => {
  const { t } = useTranslation('indexes');
  const indexes = useGetIndexes(workspaceId);
  const latest = useGetLatestImports(workspaceId);
  useRefreshWhenImportsSettle(workspaceId, latest.data);

  if (indexes.isError) {
    return <LoadError message={t('errors.load-list')} onRetry={() => void indexes.refetch()} />;
  }
  if (!indexes.isPending && indexes.data.length === 0) {
    return (
      <EmptyState
        icon={<DatabaseIcon />}
        title={t('empty-state.title')}
        description={t('empty-state.description')}
        action={newIndexAction}
      />
    );
  }

  const latestByIndex = new Map(latest.data?.map((item) => [item.indexId, item]));
  return (
    <Panel className="overflow-hidden">
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>{t('list.index')}</Table.HeaderCell>
            <Table.HeaderCell align="end" className="hidden w-[110px] md:table-cell">
              {t('list.records')}
            </Table.HeaderCell>
            <Table.HeaderCell className="hidden w-[24%] md:table-cell">
              {t('list.last-import')}
            </Table.HeaderCell>
            <Table.HeaderCell className="hidden w-[130px] lg:table-cell">
              {t('list.created')}
            </Table.HeaderCell>
            <Table.HeaderCell className="w-[1%] md:w-[24%]">
              <span className="hidden md:inline">{t('list.next-step')}</span>
            </Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        {indexes.isPending ? (
          <Table.Skeleton columns={5} rows={3} label={t('list.loading')} />
        ) : (
          <Table.Body>
            {indexes.data.map((index) => (
              <IndexRow
                key={index.id}
                workspaceId={workspaceId}
                index={index}
                latestImport={latestByIndex.get(index.id)}
              />
            ))}
          </Table.Body>
        )}
      </Table>
    </Panel>
  );
};
