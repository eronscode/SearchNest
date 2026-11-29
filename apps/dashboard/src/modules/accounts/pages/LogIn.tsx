import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/components/PageMeta';
import { CheckEmailCard } from '../components/CheckEmailCard';
import { LogInForm } from '../components/LogInForm';

export const LogIn = () => {
  const { t } = useTranslation('accounts');
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  if (unverifiedEmail) {
    return (
      <>
        <PageMeta title={t('title.check-email')} />
        <CheckEmailCard
          email={unverifiedEmail}
          backLabel={t('actions.back-to-log-in')}
          onBack={() => setUnverifiedEmail(null)}
        />
      </>
    );
  }

  return (
    <>
      <PageMeta title={t('title.log-in')} />
      <LogInForm onEmailNotVerified={setUnverifiedEmail} />
    </>
  );
};
