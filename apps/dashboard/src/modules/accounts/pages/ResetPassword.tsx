import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircleIcon, LinkBreakIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { Button, buttonVariants } from '@/components/Button';
import { Form } from '@/components/Form';
import { PageMeta } from '@/components/PageMeta';
import { Routes } from '@/config/routes';
import { getProblem, handleFormApiError } from '@/utils/api';
import { useResetPassword } from '../api/resetPassword';
import { AuthCard } from '../components/AuthCard';
import { INVALID_TOKEN } from '../constants';
import { type ResetPasswordFormValues, useResetPasswordSchema } from '../schemas/resetPassword';

const FIELDS = ['password'] as const;

type Outcome = 'form' | 'changed' | 'expired';

export const ResetPassword = () => {
  const { t } = useTranslation('accounts');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [outcome, setOutcome] = useState<Outcome>(token ? 'form' : 'expired');
  const schema = useResetPasswordSchema();
  const form = useForm<ResetPasswordFormValues>({
    defaultValues: { password: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useResetPassword({
    onSuccess: () => setOutcome('changed'),
    mutationConfig: {
      onError: (error) => {
        if (getProblem(error)?.code === INVALID_TOKEN) setOutcome('expired');
        else handleFormApiError(error, FIELDS, form.setError);
      },
    },
  });

  if (outcome === 'changed') {
    return (
      <>
        <PageMeta title={t('title.password-changed')} />
        <AuthCard>
          <AuthCard.Icon>
            <CheckCircleIcon />
          </AuthCard.Icon>
          <AuthCard.Title>{t('title.password-changed')}</AuthCard.Title>
          <AuthCard.Description>{t('description.password-changed')}</AuthCard.Description>
          <Link to={Routes.logIn} className={buttonVariants({ variant: 'primary', size: 'block' })}>
            {t('actions.continue-to-log-in')}
          </Link>
        </AuthCard>
      </>
    );
  }

  if (outcome === 'expired') {
    return (
      <>
        <PageMeta title={t('title.link-expired')} />
        <AuthCard>
          <AuthCard.Icon variant="warn">
            <LinkBreakIcon />
          </AuthCard.Icon>
          <AuthCard.Title>{t('title.link-expired')}</AuthCard.Title>
          <AuthCard.Description>{t('description.reset-link-expired')}</AuthCard.Description>
          <Link
            to={Routes.forgotPassword}
            className={buttonVariants({ variant: 'primary', size: 'block' })}
          >
            {t('actions.request-new-link')}
          </Link>
          <AuthCard.Footer>
            <Link to={Routes.logIn}>{t('actions.back-to-log-in')}</Link>
          </AuthCard.Footer>
        </AuthCard>
      </>
    );
  }

  return (
    <>
      <PageMeta title={t('title.reset-password')} />
      <AuthCard>
        <Form.Root onSubmit={form.handleSubmit(({ password }) => mutate({ token, password }))}>
          <AuthCard.Title>{t('title.reset-password')}</AuthCard.Title>
          <AuthCard.Description>{t('description.reset-password')}</AuthCard.Description>
          <Form.TextInput
            id="reset-password-password"
            type="password"
            autoComplete="new-password"
            autoFocus
            label={t('forms.labels.new-password')}
            error={form.formState.errors.password?.message}
            {...form.register('password', { onChange: () => void form.trigger('password') })}
          />
          <AuthCard.Actions>
            <Button type="submit" variant="primary" size="block" disabled={isPending}>
              {isPending ? t('actions.changing-password') : t('actions.change-password')}
            </Button>
          </AuthCard.Actions>
        </Form.Root>
      </AuthCard>
    </>
  );
};
