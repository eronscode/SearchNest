import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/components/PageMeta';
import { useAuth } from '@/hooks/useAuth';
import { OnboardingForm } from '../components/OnboardingForm';

export const Onboarding = () => {
  const { t } = useTranslation('accounts');
  const auth = useAuth();

  if (auth.status !== 'onboarding') return null;

  return (
    <>
      <PageMeta title={t('title.onboarding')} />
      <OnboardingForm member={auth.member} />
    </>
  );
};
