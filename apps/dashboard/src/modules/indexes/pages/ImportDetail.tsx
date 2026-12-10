import {
  CheckCircleIcon,
  DownloadSimpleIcon,
  RowsIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams } from 'react-router';
import { Button, buttonVariants } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { LoadError } from '@/components/LoadError';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';
import { Routes } from '@/config/routes';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getProblem } from '@/utils/api';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';
import { useDownloadRejectedFile } from '@/modules/imports/api/downloadRejectedFile';
import { useGetImport } from '@/modules/imports/api/getImport';
import { ConversionsPanel } from '@/modules/imports/components/ConversionsPanel';
import { ImportStats } from '@/modules/imports/components/ImportStats';
import { ImportStatusBadge } from '@/modules/imports/components/ImportStatusBadge';
import { ImportStatusCard } from '@/modules/imports/components/ImportStatusCard';
import { isActive } from '@/modules/imports/types';
import { RejectedRecordsPanel } from '@/modules/imports/components/RejectedRecordsPanel';
import { importTitle } from '@/modules/imports/utils';
import { useGetIndex } from '../api/getIndex';

export const ImportDetail = () => {
  const { t } = useTranslation('imports');
  const { t: ti } = useTranslation('indexes');
  const workspace = useCurrentWorkspace();
  const { indexId = '', importId = '' } = useParams();
  const ids = { workspaceId: workspace.id, indexId, importId };
  const item = useGetImport(ids);
  const index = useGetIndex(workspace.id, indexId);
  const download = useDownloadRejectedFile();

  if (item.isPending) {
    return (
      <PageLayout>
        <div aria-busy className="h-40 animate-pulse rounded-panel bg-surface" />
      </PageLayout>
    );
  }
  if (item.isError) {
    return (
      <PageLayout>
        {getProblem(item.error)?.status === 404 ? (
          <EmptyState icon={null} title={t('detail.not-found')} />
        ) : (
          <LoadError message={t('detail.load-error')} onRetry={() => void item.refetch()} />
        )}
      </PageLayout>
    );
  }

  const current = item.data;
  const title = importTitle(current);
  const creator = current.createdBy?.name;

  return (
    <>
      <PageMeta title={title} />
      <PageLayout>
        <header className="grid gap-3">
          <Breadcrumbs
            crumbs={[
              {
                label: ti('title.manage'),
                to: generatePath(Routes.workspace.indexes, { workspaceId: workspace.id }),
              },
              {
                label: index.data?.name ?? '…',
                to: generatePath(Routes.workspace.indexData, {
                  workspaceId: workspace.id,
                  indexId,
                }),
              },
              {
                label: ti('data.imports'),
                to: generatePath(Routes.workspace.indexImports, {
                  workspaceId: workspace.id,
                  indexId,
                }),
              },
              { label: title },
            ]}
          />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-all">{title}</h1>
                <ImportStatusBadge status={current.status} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-fg-2">
                {current.kind === 'import' && <span>{t('detail.file-import')}</span>}
                {creator && (
                  <span>
                    {current.kind === 'import'
                      ? t('detail.uploaded-by', { name: creator })
                      : t('detail.started-by', { name: creator })}
                  </span>
                )}
                <span>{t('detail.started', { time: formatDateTime(current.createdAt) })}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {current.hasRejectedFile && (
                <Button disabled={download.isPending} onClick={() => download.mutate(ids)}>
                  <DownloadSimpleIcon aria-hidden className="size-4" />
                  {t('actions.download-rejected')}
                </Button>
              )}
              {current.status === 'succeeded' && (
                <Link
                  to={generatePath(Routes.workspace.indexData, {
                    workspaceId: workspace.id,
                    indexId,
                  })}
                  className={cn(buttonVariants(), 'hover:no-underline')}
                >
                  <RowsIcon aria-hidden className="size-4" />
                  {t('detail.view-records')}
                </Link>
              )}
            </div>
          </div>
        </header>
        <PageLayout.Body>
          {isActive(current) && <ImportStatusCard imports={[current]} />}
          {current.status === 'failed' && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-panel border border-danger/30 bg-danger/5 p-4 text-danger"
            >
              <WarningCircleIcon aria-hidden className="mt-0.5 size-[18px] shrink-0" />
              <span>
                <b className="block font-medium">{t('detail.failed')}</b>
                {current.failureReason}
              </span>
            </p>
          )}
          <ImportStats item={current} />
          {current.rejectedCount > 0 && <RejectedRecordsPanel {...ids} />}
          {current.status === 'succeeded' &&
            current.rejectedCount === 0 &&
            current.conversions.length === 0 && (
              <p className="flex items-center gap-2 text-[13px] text-fg-2">
                <CheckCircleIcon aria-hidden className="size-4 text-accent-text" />
                {t('detail.all-clean')}
              </p>
            )}
          <ConversionsPanel conversions={current.conversions} />
        </PageLayout.Body>
      </PageLayout>
    </>
  );
};
