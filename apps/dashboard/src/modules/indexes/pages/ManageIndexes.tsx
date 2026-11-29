import { DatabaseIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';

export const ManageIndexes = () => {
  const { t } = useTranslation('indexes');

  return (
    <>
      <PageMeta title={t('title.manage')} />
      <PageLayout>
        <PageLayout.Header title={t('title.manage')} description={t('description.manage')} />
        <PageLayout.Body>
          <EmptyState
            icon={<DatabaseIcon />}
            title={t('empty-state.title')}
            description={t('empty-state.description')}
          />
        </PageLayout.Body>
      </PageLayout>
    </>
  );
};
