import { FileArrowUpIcon, type Icon, PlugsConnectedIcon, RssIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { InfoPopover } from '@/components/InfoPopover';
import type { IndexResponse as SearchIndex } from '@searchnest/contracts';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';
import { formatPercent } from '@/utils/format';
import { useFieldDetection } from '../hooks/useFieldDetection';
import { useImportFile } from '../hooks/useImportFile';
import { FileDrop } from './FileDrop';
import { ImportRunStatus } from './ImportRunStatus';
import { type NewFieldChoice, NewFields } from './NewFields';

type ChoiceProps = {
  Icon: Icon;
  title: string;
  description: string;
  isSoon?: boolean;
  onSelect?: () => void;
};

const Choice = ({ Icon, title, description, isSoon, onSelect }: ChoiceProps) => {
  const { t } = useTranslation('imports');
  return (
    <button
      type="button"
      disabled={isSoon}
      onClick={onSelect}
      className={cn(
        'grid grid-cols-[22px_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-panel border border-line p-3.5 text-left transition-colors',
        isSoon ? 'cursor-not-allowed opacity-60' : 'hover:border-accent hover:bg-accent-soft',
      )}
    >
      <Icon aria-hidden className="row-span-2 size-[22px] text-fg-2" />
      <b className="flex items-center gap-2 font-medium">
        {title}
        {isSoon && <Badge>{t('dialog.coming-soon')}</Badge>}
      </b>
      <span className="text-[13px] text-fg-2">{description}</span>
    </button>
  );
};

type ImportDataContentProps = { workspaceId: string; index: SearchIndex; onDone: () => void };

const ImportDataContent = ({ workspaceId, index, onDone }: ImportDataContentProps) => {
  const { t } = useTranslation('imports');
  const [view, setView] = useState<'choose' | 'file'>('choose');
  const [file, setFile] = useState<File | undefined>();
  const [replace, setReplace] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, NewFieldChoice>>({});
  const importFile = useImportFile(workspaceId, index.id);
  const detection = useFieldDetection();

  const read = detection.state.status !== 'idle' && detection.state.file === file;
  const detected = read && detection.state.status === 'ready' ? detection.state.detection : null;
  const known = new Set(index.fields.map((field) => field.name.toLowerCase()));
  const newFields = (detected?.fields ?? []).filter(
    (field) => !known.has(field.name.toLowerCase()),
  );
  const deleted = new Set(index.deletedFieldNames.map((name) => name.toLowerCase()));
  const choices = Object.fromEntries(
    newFields.map((field) => [
      field.name,
      overrides[field.name] ?? { add: !deleted.has(field.name.toLowerCase()), type: field.type },
    ]),
  );
  const primaryKey = index.fields.find((field) => field.isPrimaryKey);
  const isMissingId =
    detected !== null &&
    !!primaryKey &&
    !detected.fields.some((field) => field.name.toLowerCase() === primaryKey.name.toLowerCase());

  const pick = (picked: File) => {
    setFile(picked);
    setOverrides({});
    importFile.reset();
    detection.detect(picked);
  };

  const start = async () => {
    if (!file || !detected || isMissingId) return;
    const added = newFields
      .filter((field) => choices[field.name]?.add)
      .map((field) => ({ name: field.name, type: choices[field.name]!.type, isPrimaryKey: false }));
    const item = await importFile.run({
      file,
      replace,
      fields: added.length > 0 ? added : undefined,
    });
    if (!item) return;
    toast.success(t('dialog.queued'), { description: file.name });
    onDone();
  };

  const blockWhileRunning = (event: Event) => {
    if (importFile.isRunning) event.preventDefault();
  };

  return (
    <Dialog.Content
      onEscapeKeyDown={blockWhileRunning}
      onPointerDownOutside={blockWhileRunning}
      onInteractOutside={blockWhileRunning}
    >
      <Dialog.Title>{view === 'choose' ? t('dialog.title') : t('dialog.file')}</Dialog.Title>
      <Dialog.Description className="mt-1 text-[13px]">
        {view === 'choose'
          ? t('dialog.description', { index: index.name })
          : t('dialog.file-description')}
      </Dialog.Description>

      {view === 'choose' ? (
        <Dialog.Body className="grid gap-2">
          <Choice
            Icon={FileArrowUpIcon}
            title={t('dialog.file')}
            description={t('dialog.file-description')}
            onSelect={() => setView('file')}
          />
          <Choice
            Icon={PlugsConnectedIcon}
            title={t('dialog.api')}
            description={t('dialog.api-description')}
            isSoon
          />
          <Choice
            Icon={RssIcon}
            title={t('dialog.feed')}
            description={t('dialog.feed-description')}
            isSoon
          />
        </Dialog.Body>
      ) : (
        <Dialog.Body className="grid gap-4">
          <FileDrop file={file} onFile={pick} isDisabled={importFile.isRunning} />
          {read && detection.state.status === 'reading' && (
            <div className="grid gap-1.5">
              <span className="text-[13px] text-fg-2">
                {t('reading.progress', {
                  file: detection.state.file.name,
                  progress: formatPercent(detection.state.share),
                })}
              </span>
              <ProgressBar
                share={detection.state.share}
                label={t('reading.title', { file: detection.state.file.name })}
              />
            </div>
          )}
          {read && detection.state.status === 'failed' && (
            <p role="alert" className="text-[13px] text-danger">
              {t(`detection-errors.${detection.state.code}`, {
                detail: detection.state.detail ?? '',
              })}
            </p>
          )}
          {isMissingId && primaryKey && (
            <p role="alert" className="text-[13px] text-danger">
              {t('new-fields.missing-id', { field: primaryKey.name })}
            </p>
          )}
          {newFields.length > 0 && !isMissingId && (
            <NewFields
              indexName={index.name}
              fields={newFields}
              deletedNames={deleted}
              choices={choices}
              isDisabled={importFile.isRunning}
              onChange={(name, choice) =>
                setOverrides((current) => ({ ...current, [name]: choice }))
              }
            />
          )}
          <div className="flex items-center gap-1.5 text-[13px]">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                className="size-4 accent-[var(--color-accent)]"
                checked={replace}
                onChange={(event) => setReplace(event.target.checked)}
                disabled={importFile.isRunning}
              />
              <b className="font-medium">{t('dialog.replace')}</b>
            </label>
            <InfoPopover label={t('dialog.replace-info-label')}>
              {t('dialog.replace-help')}
            </InfoPopover>
          </div>
          {file && (
            <ImportRunStatus fileName={file.name} state={importFile.state} onRetry={start} />
          )}
        </Dialog.Body>
      )}

      <Dialog.Footer>
        {view === 'file' ? (
          <>
            <Button
              className="sm:mr-auto"
              onClick={() => setView('choose')}
              disabled={importFile.isRunning}
            >
              {t('actions.back')}
            </Button>
            <Button
              variant="primary"
              onClick={() => void start()}
              disabled={!detected || isMissingId || importFile.isRunning}
            >
              {t('actions.start-import')}
            </Button>
          </>
        ) : (
          <Dialog.Close asChild>
            <Button>{t('actions.cancel')}</Button>
          </Dialog.Close>
        )}
      </Dialog.Footer>
    </Dialog.Content>
  );
};

export type ImportDataDialogProps = {
  workspaceId: string;
  index: SearchIndex;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const ImportDataDialog = ({
  workspaceId,
  index,
  isOpen,
  onOpenChange,
}: ImportDataDialogProps) => (
  <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
    {isOpen && (
      <ImportDataContent
        workspaceId={workspaceId}
        index={index}
        onDone={() => onOpenChange(false)}
      />
    )}
  </Dialog.Root>
);
