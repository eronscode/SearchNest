import { PlusIcon } from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import type { IndexResponse as SearchIndex } from '@searchnest/contracts';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessGuard } from '@/components/AccessGuard';
import { Button } from '@/components/Button';
import { ImportDataDialog } from './ImportDataDialog';

export type ImportDataButtonProps = {
  workspaceId: string;
  index: SearchIndex;
  blockedReason?: 'field-changes' | 'editing-fields';
};

export const ImportDataButton = ({ workspaceId, index, blockedReason }: ImportDataButtonProps) => {
  const isBlocked = blockedReason !== undefined;
  const hasNote = blockedReason === 'field-changes';
  const { t } = useTranslation('imports');
  const noteId = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AccessGuard permission={Permission.ImportsCreate}>
      <div className="flex items-center gap-3">
        {hasNote && (
          <span id={noteId} className="text-[13px] text-fg-2">
            {t('actions.wait-for-field-changes')}
          </span>
        )}
        <Button
          variant="primary"
          disabled={isBlocked}
          aria-describedby={hasNote ? noteId : undefined}
          onClick={() => setIsOpen(true)}
        >
          <PlusIcon aria-hidden className="size-4" />
          {t('actions.import-data')}
        </Button>
      </div>
      <ImportDataDialog
        workspaceId={workspaceId}
        index={index}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      />
    </AccessGuard>
  );
};
