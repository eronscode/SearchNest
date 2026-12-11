import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import type { FieldType } from '@searchnest/fields';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Form } from '@/components/Form';
import { Panel } from '@/components/Panel';
import { formatNumber } from '@/utils/format';
import { FieldTypeSelect } from '@/modules/imports/components/FieldTypeSelect';
import { getProblem } from '@/utils/api';
import { useChangeFields } from '../api/changeFields';
import type { SearchIndex } from '../types';
import { type DraftField, draftProblems, fieldChanges, toDraft } from '../utils';
import { FieldChangeList } from './FieldChangeList';

type NewFieldNameProps = {
  field: DraftField;
  error?: string;
  onChange: (name: string) => void;
};

const NewFieldName = ({ field, error, onChange }: NewFieldNameProps) => {
  const { t } = useTranslation('indexes');
  const id = useId();

  return (
    <Form.TextInput
      id={id}
      label={t('fields.new-name')}
      isLabelHidden
      placeholder={t('fields.new-name')}
      value={field.name}
      error={error}
      autoFocus
      className="h-8 font-mono text-[13px]"
      wrapperClassName="min-w-0 flex-1"
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

export type FieldsEditorProps = {
  workspaceId: string;
  index: SearchIndex;
  isBusy: boolean;
  onDone: () => void;
};

export const FieldsEditor = ({ workspaceId, index, isBusy, onDone }: FieldsEditorProps) => {
  const { t } = useTranslation('indexes');
  const { t: tc } = useTranslation('common');
  const [draft, setDraft] = useState<DraftField[]>(() => toDraft(index.fields));
  const [isConfirming, setIsConfirming] = useState(false);
  const save = useChangeFields({ onSuccess: onDone });
  const changes = fieldChanges(index.fields, draft);
  const problems = draftProblems(draft);
  const busyNoteId = useId();
  const hasDeletes = changes.some((change) => change.change === 'delete');
  const onlyDeletes = hasDeletes && changes.every((change) => change.change === 'delete');
  const canSave = changes.length > 0 && problems.size === 0 && !isBusy;
  const isOutdated = getProblem(save.error)?.code === 'fields_changed';

  const update = (key: string, change: Partial<DraftField>) =>
    setDraft((fields) =>
      fields.map((field) => (field.key === key ? { ...field, ...change } : field)),
    );
  const remove = (key: string) => setDraft((fields) => fields.filter((field) => field.key !== key));
  const add = () =>
    setDraft((fields) => [
      { key: crypto.randomUUID(), name: '', type: 'text', isPrimaryKey: false, isNew: true },
      ...fields,
    ]);

  const primaryKey = index.fields.find((field) => field.isPrimaryKey);

  return (
    <Panel>
      <Panel.Header
        className="sticky top-0 z-10 rounded-t-panel border-b border-line bg-surface"
        title={t('fields.title')}
        description={t('fields.summary', { count: draft.length, id: primaryKey?.name ?? '' })}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={add}>
              <PlusIcon aria-hidden className="size-4" />
              {t('fields.add')}
            </Button>
            <Button onClick={onDone}>{tc('actions.cancel')}</Button>
            <Button
              variant="primary"
              disabled={!canSave}
              aria-describedby={isBusy ? busyNoteId : undefined}
              onClick={() => setIsConfirming(true)}
            >
              {t('fields.save')}
            </Button>
          </div>
        }
      />
      {isOutdated && (
        <p role="alert" className="border-b border-line px-[18px] py-2.5 text-[13px] text-danger">
          {t('fields.outdated')}
        </p>
      )}
      {isBusy && (
        <p id={busyNoteId} className="border-b border-line px-[18px] py-2.5 text-[13px] text-fg-2">
          {t('fields.busy')}
        </p>
      )}
      <ul>
        {draft.map((field) => (
          <li
            key={field.key}
            className="flex items-start justify-between gap-3 border-b border-line px-[18px] py-2 last:border-b-0"
          >
            {field.isNew ? (
              <NewFieldName
                field={field}
                error={field.name ? problems.get(field.key) : undefined}
                onChange={(name) => update(field.key, { name })}
              />
            ) : (
              <span className="flex min-h-8 min-w-0 items-center gap-2 font-mono text-[13px]">
                <span className="truncate">{field.name}</span>
                {field.isPrimaryKey && <Badge>{t('fields.id')}</Badge>}
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <FieldTypeSelect
                field={field.name || t('fields.new-name')}
                value={field.type}
                isDisabled={field.isPrimaryKey}
                onChange={(type: FieldType) => update(field.key, { type })}
              />
              <button
                type="button"
                aria-label={t('fields.delete', { field: field.name || t('fields.new-name') })}
                disabled={field.isPrimaryKey}
                onClick={() => remove(field.key)}
                className="grid size-8 place-items-center rounded-control text-fg-3 hover:bg-surface-2 hover:text-danger disabled:pointer-events-none disabled:opacity-40"
              >
                <TrashIcon aria-hidden className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        title={
          onlyDeletes
            ? t('fields.confirm.title-delete', { count: changes.length })
            : t('fields.confirm.title', { count: changes.length })
        }
        description={
          onlyDeletes
            ? index.recordCount > 0
              ? t('fields.confirm.description-delete', {
                  count: changes.length,
                  records: formatNumber(index.recordCount),
                })
              : t('fields.confirm.description-delete-empty', { count: changes.length })
            : hasDeletes
              ? t('fields.confirm.description-with-deletes')
              : t('fields.confirm.description')
        }
        confirmLabel={
          onlyDeletes
            ? t('fields.confirm.confirm-delete', { count: changes.length })
            : t('fields.save')
        }
        pendingLabel={t('fields.confirm.pending')}
        confirmVariant={hasDeletes ? 'danger' : 'primary'}
        isPending={save.isPending}
        isOpen={isConfirming}
        onOpenChange={setIsConfirming}
        onConfirm={() =>
          save.mutate(
            {
              workspaceId,
              indexId: index.id,
              body: {
                fieldsVersion: index.fieldsVersion,
                fields: draft.map(({ name, type, isPrimaryKey }) => ({
                  name: name.trim(),
                  type,
                  isPrimaryKey,
                })),
              },
            },
            { onError: () => setIsConfirming(false) },
          )
        }
      >
        <FieldChangeList changes={changes} />
      </ConfirmDialog>
    </Panel>
  );
};
