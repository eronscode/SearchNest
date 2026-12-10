import { PencilSimpleIcon } from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import { useTranslation } from 'react-i18next';
import { AccessGuard } from '@/components/AccessGuard';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Panel } from '@/components/Panel';
import { type Import, isActive } from '@/modules/imports/types';
import type { SearchIndex } from '../types';
import { FieldsEditor } from './FieldsEditor';

export type FieldsPanelProps = {
  workspaceId: string;
  index: SearchIndex;
  imports: readonly Import[];
  isEditing: boolean;
  onEditingChange: (isEditing: boolean) => void;
};

export const FieldsPanel = ({
  workspaceId,
  index,
  imports,
  isEditing,
  onEditingChange,
}: FieldsPanelProps) => {
  const { t } = useTranslation('indexes');
  const primaryKey = index.fields.find((field) => field.isPrimaryKey);

  if (isEditing) {
    return (
      <FieldsEditor
        workspaceId={workspaceId}
        index={index}
        isBusy={imports.some(isActive)}
        onDone={() => onEditingChange(false)}
      />
    );
  }

  return (
    <Panel>
      <Panel.Header
        title={t('fields.title')}
        description={t('fields.summary', {
          count: index.fields.length,
          id: primaryKey?.name ?? '',
        })}
        actions={
          <AccessGuard permission={Permission.IndexesManage}>
            <Button onClick={() => onEditingChange(true)}>
              <PencilSimpleIcon aria-hidden className="size-4" />
              {t('fields.edit')}
            </Button>
          </AccessGuard>
        }
      />
      <ul className="border-t border-line">
        {index.fields.map((field) => (
          <li
            key={field.name}
            className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-2.5 last:border-b-0"
          >
            <span className="flex items-center gap-2 font-mono text-[13px]">
              {field.name}
              {field.isPrimaryKey && <Badge>{t('fields.id')}</Badge>}
            </span>
            <Badge tone="accent">{t(`field-types.${field.type}`)}</Badge>
          </li>
        ))}
      </ul>
    </Panel>
  );
};
