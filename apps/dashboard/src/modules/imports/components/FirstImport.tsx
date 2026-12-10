import { LockSimpleIcon } from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import type { FieldDefinition } from '@searchnest/contracts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { Panel } from '@/components/Panel';
import { ProgressBar } from '@/components/ProgressBar';
import { usePermissions } from '@/hooks/usePermissions';
import type { IndexResponse as SearchIndex } from '@searchnest/contracts';
import { formatPercent } from '@/utils/format';
import { useFieldDetection } from '../hooks/useFieldDetection';
import { useImportFile } from '../hooks/useImportFile';
import { CheckFields } from './CheckFields';
import { FileDrop } from './FileDrop';
import { ImportRunStatus } from './ImportRunStatus';

export type FirstImportProps = { workspaceId: string; index: SearchIndex };

export const FirstImport = ({ workspaceId, index }: FirstImportProps) => {
  const { t } = useTranslation('imports');
  const { can } = usePermissions();
  const { state, detect, reset } = useFieldDetection();
  const importFile = useImportFile(workspaceId, index.id);
  const [fields, setFields] = useState<FieldDefinition[] | null>(null);

  if (!can(Permission.IndexesManage) || !can(Permission.ImportsCreate)) {
    return (
      <EmptyState
        icon={<LockSimpleIcon />}
        title={t('no-access.title')}
        description={t('no-access.description')}
      />
    );
  }

  const chooseAnother = () => {
    importFile.reset();
    setFields(null);
    reset();
  };

  if (state.status === 'ready') {
    const confirm = (confirmed: FieldDefinition[]) => {
      setFields(confirmed);
      void importFile.run({ file: state.file, fields: confirmed });
    };
    return (
      <div className="grid gap-4">
        <CheckFields
          key={state.file.name + state.file.lastModified}
          file={state.file}
          detection={state.detection}
          isBusy={importFile.isRunning}
          onChooseAnother={chooseAnother}
          onConfirm={confirm}
        />
        {importFile.state.status !== 'idle' && (
          <Panel>
            <Panel.Body className="pt-4">
              <ImportRunStatus
                fileName={state.file.name}
                state={importFile.state}
                onRetry={() => fields && confirm(fields)}
              />
            </Panel.Body>
          </Panel>
        )}
      </div>
    );
  }

  return (
    <Panel>
      <Panel.Header title={t('pick.title')} description={t('pick.description')} />
      <Panel.Body className="grid gap-3">
        {state.status === 'reading' ? (
          <div className="grid gap-2 rounded-panel border border-line p-5">
            <span className="font-medium">
              {t('reading.progress', {
                file: state.file.name,
                progress: formatPercent(state.share),
              })}
            </span>
            <ProgressBar
              share={state.share}
              label={t('reading.title', { file: state.file.name })}
            />
            <span className="text-[13px] text-fg-3">{t('reading.description')}</span>
          </div>
        ) : (
          <FileDrop file={state.status === 'failed' ? state.file : undefined} onFile={detect} />
        )}
        {state.status === 'failed' && (
          <p role="alert" className="text-[13px] text-danger">
            {t(`detection-errors.${state.code}`, { detail: state.detail ?? '' })}
          </p>
        )}
      </Panel.Body>
    </Panel>
  );
};
