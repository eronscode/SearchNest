import { CheckCircleIcon, LinkBreakIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { buttonVariants } from '@/components/Button';
import { AuthCard } from '../components/AuthCard';
import { PageMeta } from '@/components/PageMeta';
import { Spinner } from '@/components/Spinner';
import { Routes } from '@/config/routes';
import { useVerifyEmail } from '../api/verifyEmail';
import { CheckEmailCard } from '../components/CheckEmailCard';
import { ResendVerificationForm } from '../components/ResendVerificationForm';

export const VerifyEmail = () => {
  const { t } = useTranslation('accounts');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { isLoading, isSuccess } = useVerifyEmail(searchParams.get('token') ?? '');

  if (sentTo) {
    return (
      <>
        <PageMeta title={t('title.check-email')} />
        <CheckEmailCard
          email={sentTo}
          backLabel={t('actions.back-to-log-in')}
          onBack={() => navigate(Routes.logIn)}
        />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <PageMeta title={t('title.verifying')} />
        <AuthCard>
          <AuthCard.Title>{t('title.verifying')}</AuthCard.Title>
          <Spinner className="mt-6" />
        </AuthCard>
      </>
    );
  }

  if (isSuccess) {
    return (
      <>
        <PageMeta title={t('title.verified')} />
        <AuthCard>
          <AuthCard.Icon>
            <CheckCircleIcon />
          </AuthCard.Icon>
          <AuthCard.Title>{t('title.verified')}</AuthCard.Title>
          <AuthCard.Description>{t('description.verified')}</AuthCard.Description>
          <Link to={Routes.logIn} className={buttonVariants({ variant: 'primary', size: 'block' })}>
            {t('actions.continue-to-log-in')}
          </Link>
        </AuthCard>
      </>
    );
  }

  return (
    <>
      <PageMeta title={t('title.link-expired')} />
      <AuthCard>
        <AuthCard.Icon variant="warn">
          <LinkBreakIcon />
        </AuthCard.Icon>
        <AuthCard.Title>{t('title.link-expired')}</AuthCard.Title>
        <AuthCard.Description>{t('description.link-expired')}</AuthCard.Description>
        <ResendVerificationForm onSent={setSentTo} />
        <AuthCard.Footer>
          <Trans
            t={t}
            i18nKey="alt.already-verified"
            components={{ cta: <Link to={Routes.logIn} /> }}
          />
        </AuthCard.Footer>
      </AuthCard>
    </>
  );
};
