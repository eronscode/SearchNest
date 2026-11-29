import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/components/PageMeta';
import { CheckEmailCard } from '../components/CheckEmailCard';
import { SignUpForm } from '../components/SignUpForm';

export const SignUp = () => {
  const { t } = useTranslation('accounts');
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <>
        <PageMeta title={t('title.check-email')} />
        <CheckEmailCard
          email={sentTo}
          backLabel={t('actions.use-different-email')}
          onBack={() => setSentTo(null)}
        />
      </>
    );
  }

  return (
    <>
      <PageMeta title={t('title.sign-up')} />
      <SignUpForm onSignedUp={setSentTo} />
    </>
  );
};
