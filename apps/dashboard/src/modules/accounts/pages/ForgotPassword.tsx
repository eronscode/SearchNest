import { zodResolver } from '@hookform/resolvers/zod';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { Form } from '@/components/Form';
import { PageMeta } from '@/components/PageMeta';
import { Routes } from '@/config/routes';
import { handleFormApiError } from '@/utils/api';
import { useRequestPasswordReset } from '../api/requestPasswordReset';
import { AuthCard } from '../components/AuthCard';
import { type ForgotPasswordFormValues, useForgotPasswordSchema } from '../schemas/forgotPassword';

const FIELDS = ['email'] as const;

export const ForgotPassword = () => {
  const { t } = useTranslation('accounts');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const schema = useForgotPasswordSchema();
  const form = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: '' },
    resolver: zodResolver(schema),
  });
  const { mutate, isPending } = useRequestPasswordReset({
    onSuccess: ({ email }) => setSentTo(email),
    mutationConfig: { onError: (error) => handleFormApiError(error, FIELDS, form.setError) },
  });

  if (sentTo) {
    return (
      <>
        <PageMeta title={t('title.reset-sent')} />
        <AuthCard>
          <AuthCard.Icon>
            <EnvelopeSimpleIcon />
          </AuthCard.Icon>
          <AuthCard.Title>{t('title.reset-sent')}</AuthCard.Title>
          <AuthCard.Description>
            <Trans
              t={t}
              i18nKey="description.reset-sent"
              values={{ email: sentTo }}
              components={{ bold: <strong className="font-semibold text-fg" /> }}
            />
          </AuthCard.Description>
          <AuthCard.Footer>
            <Link to={Routes.logIn}>{t('actions.back-to-log-in')}</Link>
          </AuthCard.Footer>
        </AuthCard>
      </>
    );
  }

  return (
    <>
      <PageMeta title={t('title.forgot-password')} />
      <AuthCard>
        <Form.Root onSubmit={form.handleSubmit((values) => mutate(values))}>
          <AuthCard.Title>{t('title.forgot-password')}</AuthCard.Title>
          <AuthCard.Description>{t('description.forgot-password')}</AuthCard.Description>
          <Form.TextInput
            id="forgot-password-email"
            type="email"
            autoComplete="email"
            label={t('forms.labels.email')}
            placeholder={t('forms.placeholders.email')}
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <AuthCard.Actions>
            <Button type="submit" variant="primary" size="block" disabled={isPending}>
              {isPending ? t('actions.sending-new-link') : t('actions.send-reset-link')}
            </Button>
          </AuthCard.Actions>
        </Form.Root>
        <AuthCard.Footer>
          <Link to={Routes.logIn}>{t('actions.back-to-log-in')}</Link>
        </AuthCard.Footer>
      </AuthCard>
    </>
  );
};
