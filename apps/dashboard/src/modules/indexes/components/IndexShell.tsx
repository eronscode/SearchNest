import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { LoadError } from '@/components/LoadError';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';
import { Routes } from '@/config/routes';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { useGetImports } from '@/modules/imports/api/getImports';
import { useImportFinishedToasts } from '@/modules/imports/hooks/useImportFinishedToasts';
import { useRefreshWhenImportsSettle } from '@/modules/imports/hooks/useRefreshWhenImportsSettle';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Import } from '@/modules/imports/types';
import { getProblem } from '@/utils/api';
import { useGetIndex } from '../api/getIndex';
import { IndexActionsMenu } from './IndexActionsMenu';
import type { DataView } from './DataSection';
import { IndexHeader } from './IndexHeader';
import { IndexPageSkeleton } from './IndexPageSkeleton';
import { IndexTabs } from './IndexTabs';
import { type ImportStepState, SetupChecklist } from './SetupChecklist';
import type { SearchIndex } from '../types';

const importStepOf = (index: SearchIndex, imports: readonly Import[]): ImportStepState => {
  if (index.recordCount > 0) return 'done';
  const fileImports = imports.filter((item) => item.kind === 'import');
  if (fileImports.some((item) => item.status === 'processing')) return 'busy';
  if (fileImports.some((item) => item.status === 'queued')) return 'queued';
  return 'current';
};

export type IndexShellProps = {
  view: DataView;
  children: (index: SearchIndex, imports: UseQueryResult<Import[]>) => ReactNode;
};

export const IndexShell = ({ view, children }: IndexShellProps) => {
  const { t } = useTranslation('indexes');
  const workspace = useCurrentWorkspace();
  const { indexId = '' } = useParams();
  const index = useGetIndex(workspace.id, indexId);
  const imports = useGetImports(workspace.id, indexId);
  useRefreshWhenImportsSettle(workspace.id, imports.data);
  useImportFinishedToasts(workspace.id, imports.data);

  if (index.isPending) {
    return <IndexPageSkeleton workspaceId={workspace.id} indexId={indexId} view={view} />;
  }
  if (index.isError) {
    return (
      <PageLayout>
        {getProblem(index.error)?.status === 404 ? (
          <EmptyState
            icon={null}
            title={t('errors.not-found')}
            action={
              <Link to={generatePath(Routes.workspace.indexes, { workspaceId: workspace.id })}>
                {t('title.manage')}
              </Link>
            }
          />
        ) : (
          <LoadError message={t('errors.load-index')} onRetry={() => void index.refetch()} />
        )}
      </PageLayout>
    );
  }

  return (
    <>
      <PageMeta title={index.data.name} />
      <PageLayout>
        <IndexHeader
          workspaceId={workspace.id}
          index={index.data}
          actions={<IndexActionsMenu workspaceId={workspace.id} index={index.data} />}
        />
        <SetupChecklist importStep={importStepOf(index.data, imports.data ?? [])} />
        <IndexTabs workspaceId={workspace.id} indexId={index.data.id} />
        <PageLayout.Body>{children(index.data, imports)}</PageLayout.Body>
      </PageLayout>
    </>
  );
};
