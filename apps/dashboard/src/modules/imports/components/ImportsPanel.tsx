import { TrayIcon } from '@phosphor-icons/react';
import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { LoadError } from '@/components/LoadError';
import { Panel } from '@/components/Panel';
import type { Import } from '../types';
import { ImportsTable } from './ImportsTable';

export type ImportsPanelProps = {
  workspaceId: string;
  imports: UseQueryResult<Import[]>;
};

export const ImportsPanel = ({ workspaceId, imports }: ImportsPanelProps) => {
  const { t } = useTranslation('imports');

  return (
    <Panel>
      <Panel.Header title={t('table.title')} description={t('table.description')} />
      {imports.isPending && <ImportsTable workspaceId={workspaceId} />}
      {imports.isError && (
        <Panel.Body>
          <LoadError message={t('table.load-error')} onRetry={() => void imports.refetch()} />
        </Panel.Body>
      )}
      {imports.isSuccess &&
        (imports.data.length > 0 ? (
          <ImportsTable workspaceId={workspaceId} imports={imports.data} />
        ) : (
          <Panel.Body className="grid justify-items-center gap-1 py-8 text-fg-3">
            <TrayIcon aria-hidden className="size-6" />
            {t('table.empty')}
          </Panel.Body>
        ))}
    </Panel>
  );
};
