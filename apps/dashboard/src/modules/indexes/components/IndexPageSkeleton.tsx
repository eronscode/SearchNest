import { RowsIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PageLayout } from '@/components/PageLayout';
import { Panel } from '@/components/Panel';
import { Skeleton } from '@/components/Skeleton';
import { Table } from '@/components/Table';
import { Routes } from '@/config/routes';
import { type DataView, DataViewSwitch } from './DataSection';
import { IndexTabs } from './IndexTabs';
import { SetupChecklistSkeleton } from './SetupChecklist';

export type IndexPageSkeletonProps = { workspaceId: string; indexId: string; view: DataView };

export const IndexPageSkeleton = ({ workspaceId, indexId, view }: IndexPageSkeletonProps) => {
  const { t } = useTranslation('indexes');

  return (
    <PageLayout>
      <div aria-busy aria-label={t('loading.index')} className="contents">
        <header className="grid gap-3">
          <Breadcrumbs
            crumbs={[
              {
                label: t('title.manage'),
                to: generatePath(Routes.workspace.indexes, { workspaceId }),
              },
              { label: <Skeleton isText className="w-24" /> },
            ]}
          />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid gap-1.5">
              <h1>
                <Skeleton isText className="w-48" />
              </h1>
              <div className="flex text-[13px]">
                <span className="flex items-center gap-1.5">
                  <RowsIcon aria-hidden className="size-4 text-fg-3" />
                  <Skeleton isText className="w-20" />
                </span>
              </div>
            </div>
            <Skeleton className="h-[34px] w-[34px] rounded-control" />
          </div>
        </header>
        <SetupChecklistSkeleton />
        <IndexTabs workspaceId={workspaceId} indexId={indexId} />
        <PageLayout.Body>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <DataViewSwitch workspaceId={workspaceId} indexId={indexId} />
              <Skeleton className="h-[34px] w-32 rounded-control" />
            </div>
            <Panel className="overflow-hidden">
              <Panel.Header
                title={<Skeleton isText className="w-24" />}
                description={<Skeleton isText className="w-64 max-w-full" />}
                actions={
                  view === 'records' ? (
                    <Skeleton className="h-[34px] w-full rounded-control sm:w-72" />
                  ) : undefined
                }
              />
              <Table>
                <Table.Skeleton columns={6} rows={9} label={t('loading.content')} />
              </Table>
            </Panel>
          </div>
        </PageLayout.Body>
      </div>
    </PageLayout>
  );
};
