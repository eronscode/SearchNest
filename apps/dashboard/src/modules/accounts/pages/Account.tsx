import { useTranslation } from 'react-i18next';
import { PageLayout } from '@/components/PageLayout';
import { PageMeta } from '@/components/PageMeta';
import { Panel } from '@/components/Panel';
import { useCurrentMember } from '@/hooks/useCurrentMember';
import { ProfileForm } from '../components/ProfileForm';

export const Account = () => {
  const { t } = useTranslation('accounts');
  const member = useCurrentMember();

  return (
    <>
      <PageMeta title={t('account.title')} />
      <PageLayout>
        <PageLayout.Header title={t('account.title')} description={t('account.description')} />
        <PageLayout.Body>
          <Panel>
            <Panel.Header title={t('account.profile.title')} />
            <Panel.Body>
              <ProfileForm member={member} />
            </Panel.Body>
          </Panel>
        </PageLayout.Body>
      </PageLayout>
    </>
  );
};
