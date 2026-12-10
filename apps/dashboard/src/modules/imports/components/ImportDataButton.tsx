import { PlusIcon } from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import type { IndexResponse as SearchIndex } from '@searchnest/contracts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessGuard } from '@/components/AccessGuard';
import { Button } from '@/components/Button';
import { ImportDataDialog } from './ImportDataDialog';

export type ImportDataButtonProps = { workspaceId: string; index: SearchIndex };

export const ImportDataButton = ({ workspaceId, index }: ImportDataButtonProps) => {
  const { t } = useTranslation('imports');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AccessGuard permission={Permission.ImportsCreate}>
      <Button variant="primary" onClick={() => setIsOpen(true)}>
        <PlusIcon aria-hidden className="size-4" />
        {t('actions.import-data')}
      </Button>
      <ImportDataDialog
        workspaceId={workspaceId}
        index={index}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      />
    </AccessGuard>
  );
};
