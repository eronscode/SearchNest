import { FileArrowUpIcon, FileCodeIcon, FileCsvIcon } from '@phosphor-icons/react';
import { type ChangeEvent, type DragEvent, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { formatBytes } from '@/utils/format';
import { ACCEPTED_FILES, MAX_FILE_BYTES } from '../constants';
import { formatOf } from '../detection/types';

export type FileDropProps = { file?: File; isDisabled?: boolean; onFile: (file: File) => void };

export const FileDrop = ({ file, isDisabled, onFile }: FileDropProps) => {
  const { t } = useTranslation('imports');
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [isOver, setIsOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const size = formatBytes(MAX_FILE_BYTES);

  const pick = (picked: File | undefined) => {
    if (!picked || isDisabled) return;
    if (!formatOf(picked.name)) return setError(t('pick.wrong-type'));
    if (picked.size > MAX_FILE_BYTES) return setError(t('pick.too-large', { size }));
    setError(null);
    onFile(picked);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsOver(false);
    pick(event.dataTransfer.files[0]);
  };

  return (
    <div className="grid gap-1.5">
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={onDrop}
        className={cn(
          'cursor-pointer rounded-panel transition-colors has-[:focus-visible]:shadow-ring',
          isDisabled && 'pointer-events-none opacity-60',
          file
            ? 'flex items-center gap-3 border border-line-strong bg-surface px-4 py-3 hover:bg-surface-2/50'
            : 'grid justify-items-center gap-1.5 border-2 border-dashed border-line-strong bg-surface-2/50 px-5 py-8 text-center',
          isOver && 'border-accent bg-accent-soft',
          error && 'border-danger',
        )}
      >
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_FILES}
          className="sr-only"
          disabled={isDisabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            pick(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        {file ? (
          <SelectedFile file={file} />
        ) : (
          <>
            <FileArrowUpIcon aria-hidden className="size-7 text-fg-3" />
            <b className="font-medium">{t('pick.drop')}</b>
            <span className="text-[13px] text-fg-2">{t('pick.limit', { size })}</span>
          </>
        )}
      </label>
      {error && (
        <span id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
};

const SelectedFile = ({ file }: { file: File }) => {
  const { t } = useTranslation('imports');
  const format = formatOf(file.name);
  const Icon = format === 'csv' ? FileCsvIcon : FileCodeIcon;

  return (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-accent-text">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <b className="truncate font-medium">{file.name}</b>
        <span className="text-[13px] text-fg-2">
          {t('pick.selected', { format: format?.toUpperCase(), size: formatBytes(file.size) })}
        </span>
      </span>
      <span className="text-[13px] font-medium text-accent-text">{t('pick.change')}</span>
    </>
  );
};
