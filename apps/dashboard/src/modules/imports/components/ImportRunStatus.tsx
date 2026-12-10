import { CircleNotchIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { getApiErrorDescription, getProblem } from '@/utils/api';
import { formatPercent } from '@/utils/format';
import type { ImportFileState } from '../hooks/useImportFile';

export type ImportRunStatusProps = {
  fileName: string;
  state: ImportFileState;
  onRetry: () => void;
};

export const ImportRunStatus = ({ fileName, state, onRetry }: ImportRunStatusProps) => {
  const { t } = useTranslation('imports');

  if (state.status === 'failed') {
    const isUploadFailure =
      state.phase === 'uploading' && isAxiosError(state.error) && !getProblem(state.error);
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-danger">
          <WarningCircleIcon aria-hidden className="size-[18px]" />
          {isUploadFailure ? t('run.upload-failed') : getApiErrorDescription(state.error)}
        </span>
        <Button onClick={onRetry}>{t('run.retry')}</Button>
      </div>
    );
  }
  if (state.status !== 'running') return null;

  if (state.phase === 'uploading') {
    const label = t('run.uploading', { file: fileName, progress: formatPercent(state.share) });
    return (
      <div className="grid gap-2">
        <span className="text-[13px] font-medium">{label}</span>
        <ProgressBar share={state.share} label={label} />
        <span className="text-xs text-fg-3">{t('run.keep-open')}</span>
      </div>
    );
  }
  return (
    <span className="flex items-center gap-2 text-[13px] text-fg-2">
      <CircleNotchIcon aria-hidden className="size-4 animate-spin" />
      {t('run.starting')}
    </span>
  );
};
