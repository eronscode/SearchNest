import { PlusIcon } from '@phosphor-icons/react';
import { Permission } from '@searchnest/authorization';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessGuard } from '@/components/AccessGuard';
import { Button } from '@/components/Button';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { IndexList } from '../components/IndexList';
import { NewIndexDialog } from '../components/NewIndexDialog';

export const ManageIndexes = () => {
  const { t } = useTranslation('indexes');
  const workspace = useCurrentWorkspace();
  const [isCreating, setIsCreating] = useState(false);
  const newIndexButton = (
    <AccessGuard permission={Permission.IndexesManage}>
      <Button variant="primary" onClick={() => setIsCreating(true)}>
        <PlusIcon aria-hidden className="size-4" />
        {t('actions.new-index')}
      </Button>
    </AccessGuard>
  );

  return (
    <>
      <PageMeta title={t('title.manage')} />
      <PageLayout>
        <PageLayout.Header
          title={t('title.manage')}
          description={t('description.manage')}
          actions={newIndexButton}
        />
        <PageLayout.Body>
          <IndexList workspaceId={workspace.id} newIndexAction={newIndexButton} />
        </PageLayout.Body>
      </PageLayout>
      <NewIndexDialog workspaceId={workspace.id} isOpen={isCreating} onOpenChange={setIsCreating} />
    </>
  );
};
